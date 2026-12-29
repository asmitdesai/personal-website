'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { HOUR, TURN, clock, runRule, type FieldEvent, type RuleId } from '@/lib/field';

interface Props {
  events: readonly FieldEvent[];
  rule: RuleId;
  /** Element whose box the disc is centred in. */
  stage: RefObject<HTMLDivElement | null>;
  still: boolean;
}

const TILT = 1.06; // radians; 0 is top-down
const CAMERA = 3.4;
const SWEEP_MS = 1300;
const CHAIN_NAMES: Record<FieldEvent['kind'], string> = {
  launch: 'Encoded PowerShell, from Word',
  network: 'Outbound connection',
  lsass: 'Opens LSASS memory',
};

const mod = (a: number, n: number) => ((a % n) + n) % n;
const radiusAt = (t: number) => 0.13 + 0.87 * (t / HOUR);
const angleAt = (t: number) => (t / TURN) * Math.PI * 2;

export function EventField({ events, rule, stage, still }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const applyRef = useRef<((rule: RuleId) => void) | null>(null);
  const ruleRef = useRef(rule);

  useEffect(() => {
    ruleRef.current = rule;
    applyRef.current?.(rule);
  }, [rule]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => css.getPropertyValue(name).trim();
    const DUST = color('--color-dust');
    const FG = color('--color-fg');
    const SIGNAL = color('--color-accent');
    const BG = color('--color-bg');
    const font = `500 13px ${getComputedStyle(document.body).fontFamily}`;

    // Spiral layout: angle is time within a turn, radius is time within the hour.
    const n = events.length;
    const radius = new Float32Array(n);
    const angle = new Float32Array(n);
    const shade = new Float32Array(n);
    const lift = new Float32Array(n);
    const target = new Float32Array(n);
    const sx = new Float32Array(n);
    const sy = new Float32Array(n);
    events.forEach((e, i) => {
      const noise = mod(Math.sin(i * 127.1) * 43758.5, 1);
      radius[i] = radiusAt(e.t) + (e.malicious ? 0 : (noise - 0.5) * 0.016);
      angle[i] = angleAt(e.t);
      shade[i] = 0.34 + 0.66 * mod(noise * 7.3, 1) ** 3;
    });

    let width = 0;
    let height = 0;
    let cx = 0;
    let cy = 0;
    let scale = 1;
    let spin = -0.6;
    let chain: number[] = [];
    let current: RuleId = 0;
    let sweepStart = -Infinity;
    let frame = 0;
    let last = 0;
    let visible = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -1, py: -1 };

    // Turn the attack to the front of the disc.
    const facing = Math.PI * 1.36 - angle[events.findIndex((e) => e.malicious)];

    function apply(next: RuleId) {
      const alerts = runRule(events, next);
      target.fill(0);
      alerts.flat().forEach((id) => { target[id] = next === 3 ? 0.42 : 0.17; });
      chain = next === 3 ? alerts[0] ?? [] : [];
      current = next;
      sweepStart = next === 0 ? -Infinity : performance.now();
      if (still) {
        lift.set(target);
        if (chain.length) spin = facing;
      }
      schedule();
    }

    function project(r: number, a: number, h: number): [number, number, number] {
      const theta = a + spin + pointer.x * 0.12;
      const tilt = TILT + pointer.y * 0.06;
      const x = r * Math.cos(theta);
      const z = -r * Math.sin(theta); // time runs left to right along the front edge
      const depth = z * Math.sin(tilt) + h * Math.cos(tilt);
      const p = CAMERA / (CAMERA - depth);
      return [cx + x * scale * p, cy + (z * Math.cos(tilt) - h * Math.sin(tilt)) * scale * p, p];
    }

    type Side = 'left' | 'right' | 'above' | 'below-left' | 'below-right';

    function label(text: string, detail: string, x: number, y: number, tone: string, side: Side = 'right') {
      if (!ctx) return;
      ctx.font = font;
      const w = Math.max(ctx.measureText(text).width, ctx.measureText(detail).width);
      if (side === 'right' && x + 16 + w > width - 16) side = 'above';
      let left = x + 16;
      let top = y - 2;
      if (side === 'left') left = x - 16 - w;
      if (side === 'above') { left = x - w / 2; top = y - 34; }
      if (side === 'below-left') { left = x - w; top = y + 30; }
      if (side === 'below-right') { left = x; top = y + 30; }
      left = Math.max(16, Math.min(left, width - 16 - w));
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = BG;
      ctx.fillRect(left - 6, top - 15, w + 12, 39);
      ctx.globalAlpha = 1;
      ctx.fillStyle = tone;
      ctx.fillText(text, left, top);
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = FG;
      ctx.fillText(detail, left, top + 17);
      ctx.globalAlpha = 1;
    }

    function drawSweep(wave: number) {
      if (!ctx || wave <= 0 || wave >= 1.15) return;
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const [x, y] = project(wave, (i / 96) * Math.PI * 2, 0);
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = FG;
      ctx.globalAlpha = 0.35 * (1.15 - wave);
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function drawDust(wave: number, dt: number) {
      if (!ctx) return;
      const dim = current === 3 ? 0.55 : 1;
      ctx.fillStyle = DUST;
      for (let i = 0; i < n; i++) {
        // An event only rises once the sweep has reached it.
        const goal = radius[i] < wave || target[i] === 0 ? target[i] : lift[i];
        if (!still) lift[i] += (goal - lift[i]) * Math.min(1, dt * 7);
        const [x, y, p] = project(radius[i], angle[i], lift[i]);
        sx[i] = x;
        sy[i] = y;
        if (lift[i] > 0.01) continue;
        const size = p * (0.8 + shade[i] * 1.3);
        ctx.globalAlpha = Math.min(1, shade[i] * p * p * dim * 0.95);
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }

    function drawAlerts(inChain: Set<number>) {
      if (!ctx) return;
      for (let i = 0; i < n; i++) {
        if (lift[i] <= 0.01) continue;
        const hot = inChain.has(i);
        const [bx, by] = project(radius[i], angle[i], 0);
        ctx.strokeStyle = hot ? SIGNAL : FG;
        ctx.fillStyle = hot ? SIGNAL : FG;
        ctx.globalAlpha = hot ? 0.6 : 0.28;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(sx[i], sy[i]);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(sx[i], sy[i], hot ? 4.5 : 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawChain() {
      if (!ctx || chain.length < 2) return;
      const h = lift[chain[0]];
      if (h < 0.05) return;
      // Follow the spiral between events, so the line is literally elapsed time.
      const from = events[chain[0]].t;
      const to = events[chain[chain.length - 1]].t;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = from + ((to - from) * i) / 40;
        const [x, y] = project(radiusAt(t), angleAt(t), h);
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = SIGNAL;
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (h < 0.3) return;
      const sides: Side[] = width < 640 ? ['below-left', 'above', 'below-right'] : ['left', 'above', 'right'];
      chain.forEach((id, i) => {
        const e = events[id];
        label(CHAIN_NAMES[e.kind], e.kind === 'launch' ? clock(e.t) : `${e.t - from} seconds later`, sx[id], sy[id], SIGNAL, sides[i]);
      });
    }

    function drawHover(inChain: Set<number>) {
      if (!ctx || pointer.px < 0) return;
      let hover = -1;
      let best = 15 * 15;
      for (let i = 0; i < n; i++) {
        const d = (sx[i] - pointer.px) ** 2 + (sy[i] - pointer.py) ** 2;
        if (d < best && !inChain.has(i)) { best = d; hover = i; }
      }
      if (hover < 0) return;
      const e = events[hover];
      ctx.globalAlpha = 1;
      ctx.strokeStyle = FG;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx[hover], sy[hover], 6, 0, Math.PI * 2);
      ctx.stroke();
      const what = e.kind === 'network' ? 'network connection' : e.kind === 'lsass' ? 'LSASS access' : `started by ${e.parent}`;
      label(e.cmd || e.image, `${clock(e.t)}, ${what}`, sx[hover], sy[hover], FG);
    }

    function draw(now: number) {
      frame = 0;
      if (!ctx) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const wave = still ? 2 : ((now - sweepStart) / SWEEP_MS) * 1.15;

      if (!still) {
        pointer.x += (pointer.tx - pointer.x) * 0.06;
        pointer.y += (pointer.ty - pointer.y) * 0.06;
        if (current === 3) {
          const delta = mod(facing - spin + Math.PI, Math.PI * 2) - Math.PI;
          spin += delta * Math.min(1, dt * 1.8);
        } else {
          spin += dt * 0.045;
        }
      }

      const inChain = new Set(chain);
      ctx.clearRect(0, 0, width, height);
      drawSweep(wave);
      drawDust(wave, dt);
      drawAlerts(inChain);
      drawChain();
      drawHover(inChain);
      ctx.globalAlpha = 1;
      if (!still) schedule();
    }

    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function resize() {
      if (!canvas || !ctx) return;
      const box = canvas.getBoundingClientRect();
      const area = stage.current?.getBoundingClientRect() ?? box;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = area.left - box.left + area.width * (area.width < 500 ? 0.5 : 0.6);
      cy = area.top - box.top + area.height * 0.54;
      scale = area.width < 500 ? area.width * 0.56 : Math.min(area.width * 0.64, area.height * 0.95);
      schedule();
    }

    function onMove(e: PointerEvent) {
      if (!canvas) return;
      const box = canvas.getBoundingClientRect();
      pointer.px = e.clientX - box.left;
      pointer.py = e.clientY - box.top;
      if (e.pointerType === 'mouse') {
        pointer.tx = (pointer.px / width) * 2 - 1;
        pointer.ty = (pointer.py / height) * 2 - 1;
      }
      schedule();
    }

    function onLeave() {
      pointer.px = -1;
      pointer.tx = 0;
      pointer.ty = 0;
      schedule();
    }

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    if (stage.current) sizes.observe(stage.current);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    seen.observe(canvas);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', schedule);

    applyRef.current = apply;
    resize();
    apply(ruleRef.current);

    return () => {
      applyRef.current = null;
      if (frame) cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [events, stage, still]);

  return <canvas ref={canvasRef} data-event-field aria-hidden="true" className="absolute inset-0 h-full w-full touch-pan-y" />;
}
