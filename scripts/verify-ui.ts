import { mkdirSync } from 'node:fs';
import { chromium, type Page } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://localhost:3100';
const OUT = 'test-results/ui';

type ViewportName = 'desktop' | 'mobile';
type MotionMode = 'full' | 'reduced';

const VIEWPORTS: Record<ViewportName, { width: number; height: number }> = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

const ROUTES = [
  '/',
  '/about',
  '/projects',
  '/projects/ubuntils',
  '/writeups/thm',
  '/writeups/security',
  '/writeups/security/alert-fatigue-rule-writing-not-headcount',
  '/tags/detection-engineering',
  '/preview/ubuntils',
];

interface Check {
  path: string;
  selector: string;
  why: string;
  state?: 'attached' | 'visible' | 'hidden' | 'detached';
  viewport?: ViewportName;
  motion?: MotionMode;
}

interface HookContext {
  path: string;
  viewport: ViewportName;
  motion: MotionMode;
}

type PageHook = (page: Page, ctx: HookContext) => Promise<string | null>;

const ALERT_POST = '/writeups/security/alert-fatigue-rule-writing-not-headcount';

const CHECKS: Check[] = [
  { path: '/', selector: '[data-event-field]', state: 'attached', why: 'hero draws the event field' },
  { path: '/', selector: '[data-rule="3"][aria-pressed="true"]', why: 'autoplay (or reduced motion) ends on the correlation rule' },
  { path: '/', selector: '[data-noise-figure] svg', why: 'ubuntils before/after figure' },
  { path: '/', selector: '[data-pipeline] li >> nth=4', why: 'internship pipeline has five stops' },
  { path: '/', selector: '[data-post]', why: 'recent writing is listed' },
  { path: '/', selector: 'nav a[aria-current="page"]', state: 'detached', why: 'no section is active on home' },
  { path: '/projects/ubuntils', selector: 'nav a[aria-current="page"][href="/projects"]', why: 'Work is active inside a project' },
  { path: '/projects/ubuntils', selector: '[data-release-note]', why: 'old write-up points at the current release' },
  { path: '/projects/ubuntils', selector: '[data-post-header] a[href="/projects"]', why: 'back link' },
  { path: '/projects', selector: 'main >> text=AgentEDR', why: 'GitHub projects are listed' },
  { path: '/writeups/thm', selector: 'nav a[aria-current="page"][href="/writeups/thm"]', why: 'TryHackMe tab is active' },
  { path: '/writeups/thm', selector: '[data-empty-state]', why: 'empty list shows EmptyState (local DB has none)' },
  { path: '/tags/detection-engineering', selector: '[data-post]', why: 'tag page lists posts' },
  { path: ALERT_POST, selector: '[data-toc] a', viewport: 'desktop', why: 'contents rail' },
  { path: ALERT_POST, selector: '.code-block-bar', why: 'code blocks show their language' },
  { path: ALERT_POST, selector: '.reading-progress', state: 'attached', motion: 'full', why: 'progress bar mounted' },
  { path: '/preview/ubuntils', selector: '[data-post-header]', why: 'preview uses the shared layout' },
  { path: '/about', selector: '[data-skills] dt', why: 'skills listed' },
  { path: '/about', selector: '[data-secpod] li', why: 'SecPod work is listed' },
  { path: '/about', selector: '[data-certifications] dt', why: 'certifications listed' },
];

const HOOKS: PageHook[] = [
  // Clicking a rule selects it and it stays selected (autoplay must not take over).
  async (page, { path }) => {
    if (path !== '/') return null;
    await page.locator('[data-rule="1"]').click();
    await page.waitForTimeout(3800);
    const pressed = await page.locator('[data-rule][aria-pressed="true"]').getAttribute('data-rule');
    await page.locator('[data-rule="3"]').click();
    await page.waitForTimeout(2500);
    return pressed === '1' ? null : `rule 1 did not stay selected (got ${pressed})`;
  },
  // Every contents link must point at a real heading, and the title must not repeat.
  async (page, { path }) => {
    if (!path.startsWith('/projects/') && !path.startsWith('/writeups/security/')) return null;
    const missing = (await page.evaluate(
      `Array.from(document.querySelectorAll('[data-toc] a')).map((a) => a.getAttribute('href').slice(1)).filter((id) => !document.getElementById(id))`,
    )) as string[];
    const h1s = await page.locator('h1').count();
    if (missing.length) return `contents links without a heading: ${missing.join(', ')}`;
    return h1s === 1 ? null : `${h1s} h1 elements`;
  },
  // Search opens from the keyboard, finds a post, and Enter navigates to it.
  async (page, { path, motion }) => {
    if (path !== '/about') return null;
    await page.keyboard.press('Control+k');
    const input = page.locator('.command-menu input');
    await input.fill('alert fatigue');
    await page.locator('.command-menu li', { hasText: 'Alert Fatigue' }).waitFor({ timeout: 5000 });
    await page.keyboard.press('Enter');
    await page.waitForURL('**/alert-fatigue-rule-writing-not-headcount', { timeout: 10_000 });
    await page.goBack();
    await page.locator('[data-skills]').waitFor({ timeout: 10_000 });
    await page.waitForTimeout(motion === 'full' ? 600 : 100);
    return null;
  },
  // Reduced motion: content is visible on first paint and no CSS animation keeps running.
  async (page, { motion }) => {
    if (motion !== 'reduced') return null;
    const issues = (await page.evaluate(`(() => {
      const faded = Array.from(document.querySelectorAll('body *')).filter((el) => {
        if (el.closest('[aria-hidden="true"], .copy-button')) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && Number(getComputedStyle(el).opacity) < 1;
      }).length;
      const running = document.getAnimations().filter((a) => a.playState === 'running' && !(a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('[aria-hidden="true"]'))).length;
      return { faded, running };
    })()`)) as { faded: number; running: number };
    const out: string[] = [];
    if (issues.faded) out.push(`${issues.faded} element(s) not fully visible before scrolling`);
    if (issues.running) out.push(`${issues.running} animation(s) still running`);
    return out.length ? `reduced motion: ${out.join(', ')}` : null;
  },
];

// Kept as a string so tsx's keepNames helpers never leak into the browser.
const INSPECT = `(() => {
  const overflow = document.documentElement.scrollWidth > window.innerWidth;
  const hidden = Array.from(document.querySelectorAll('body *'))
    .filter((el) => {
      if (el.closest('[aria-hidden="true"], .copy-button, script, style, noscript')) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).opacity === '0';
    })
    .slice(0, 5)
    .map((el) => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''));
  return { overflow, hidden };
})()`;

async function sweep(page: Page) {
  const height = (await page.evaluate('document.documentElement.scrollHeight')) as number;
  const step = Math.round(((await page.evaluate('window.innerHeight')) as number) * 0.6);
  for (let y = 0; y <= height; y += step) {
    await page.evaluate(`window.scrollTo(0, ${y})`);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(900);
  await page.evaluate('window.scrollTo(0, 0)');
  await page.waitForTimeout(300);
}

function shotName(path: string): string {
  return path === '/' ? 'home' : path.slice(1).replace(/\//g, '_');
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const failures: string[] = [];

  const motions = (['full', 'reduced'] as const).filter((m) => !process.env.VERIFY_MOTION || m === process.env.VERIFY_MOTION);
  for (const motion of motions) {
    for (const viewport of Object.keys(VIEWPORTS) as ViewportName[]) {
      const context = await browser.newContext({
        viewport: VIEWPORTS[viewport],
        reducedMotion: motion === 'reduced' ? 'reduce' : 'no-preference',
      });
      for (const path of ROUTES) {
        const label = `${motion}/${viewport} ${path}`;
        const page = await context.newPage();
        const errors: string[] = [];
        page.on('console', (m) => {
          if (m.type() === 'error') errors.push(m.text());
        });
        page.on('pageerror', (e) => errors.push(e.message));

        const res = await page.goto(BASE + path, { waitUntil: 'networkidle' });
        if (!res || res.status() >= 400) failures.push(`${label}: HTTP ${res?.status() ?? 'no response'}`);

        const checks = CHECKS.filter(
          (c) => c.path === path && (!c.viewport || c.viewport === viewport) && (!c.motion || c.motion === motion),
        );
        for (const c of checks) {
          const state = c.state ?? 'visible';
          try {
            await page.locator(c.selector).first().waitFor({ state, timeout: 10_000 });
          } catch {
            failures.push(`${label}: expected ${c.selector} to be ${state} — ${c.why}`);
          }
        }
        for (const hook of HOOKS) {
          const err = await hook(page, { path, viewport, motion });
          if (err) failures.push(`${label}: ${err}`);
        }

        await sweep(page);
        const { overflow, hidden } = (await page.evaluate(INSPECT)) as { overflow: boolean; hidden: string[] };
        if (overflow) failures.push(`${label}: horizontal scroll`);
        if (hidden.length) failures.push(`${label}: invisible content: ${hidden.join(', ')}`);
        if (errors.length) failures.push(`${label}: console errors: ${errors.slice(0, 3).join(' | ')}`);

        await page.screenshot({ path: `${OUT}/${motion}-${viewport}-${shotName(path)}.png`, fullPage: true });
        await page.close();
      }
      await context.close();
    }
  }

  await browser.close();
  if (failures.length) {
    console.error(`\n✖ ${failures.length} UI check(s) failed:\n${failures.map((f) => `  - ${f}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`✔ UI verification passed (${ROUTES.length} routes × 2 viewports × 2 motion modes)`);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
