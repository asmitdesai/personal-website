// One simulated hour of Windows process telemetry, and the three rules from
// "Alert Fatigue Is a Rule-Writing Problem" run against it for real.

export const HOUR = 3600;
export const TURN = 150; // seconds per revolution of the spiral
export const CORRELATION_WINDOW = 30;

export interface FieldEvent {
  id: number;
  t: number; // seconds since the start of the hour
  guid: number; // process GUID, shared by events from the same process
  kind: 'launch' | 'network' | 'lsass';
  image: string;
  parent: string;
  cmd: string;
  malicious: boolean;
}

export type RuleId = 0 | 1 | 2 | 3;

const BACKGROUND = [
  'svchost.exe', 'chrome.exe', 'explorer.exe', 'teams.exe', 'conhost.exe', 'msedge.exe',
  'taskhostw.exe', 'outlook.exe', 'searchindexer.exe', 'backup-agent.exe', 'code.exe', 'wmiprvse.exe',
];
const ADMIN_PARENTS = ['services.exe', 'explorer.exe', 'taskeng.exe', 'rmm-agent.exe', 'gpscript.exe'];

function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateField(count = 6400, seed = 41): FieldEvent[] {
  const rand = rng(seed);
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)];
  const events: Omit<FieldEvent, 'id'>[] = [];
  let guid = 1;

  while (events.length < count - 3) {
    const t = rand() * HOUR;
    const roll = rand();
    if (roll < 0.0125) {
      // Legitimate automation that encodes its commands.
      const hidden = rand() < 0.35;
      events.push({
        t, guid: guid++, kind: 'launch', image: 'powershell.exe', parent: pick(ADMIN_PARENTS),
        cmd: `powershell ${hidden ? '-w hidden ' : ''}-enc SQBtAHAA…`, malicious: false,
      });
    } else {
      events.push({
        t, guid: guid++, kind: roll < 0.2 ? 'network' : 'launch', image: pick(BACKGROUND),
        parent: 'explorer.exe', cmd: '', malicious: false,
      });
    }
  }

  // The attack. Uses -e, which PowerShell accepts and a match on "-enc" misses.
  const start = 2816;
  const attack = { guid, image: 'powershell.exe', parent: 'winword.exe', malicious: true };
  events.push({ ...attack, t: start, kind: 'launch', cmd: 'powershell -w hidden -e JABjAGwA…' });
  events.push({ ...attack, t: start + 9, kind: 'network', cmd: '' });
  events.push({ ...attack, t: start + 24, kind: 'lsass', cmd: '' });

  return events.sort((a, b) => a.t - b.t).map((e, id) => ({ ...e, id }));
}

const isPowerShell = (e: FieldEvent) => e.kind === 'launch' && e.image === 'powershell.exe';

function matchString(e: FieldEvent): boolean {
  return isPowerShell(e) && e.cmd.includes('-enc');
}

function matchNarrowed(e: FieldEvent): boolean {
  return matchString(e) && e.cmd.includes('-w') && e.cmd.includes('hidden')
    && !['services.exe', 'explorer.exe'].includes(e.parent);
}

/** Returns alerts; each alert is the list of event ids behind it. */
export function runRule(events: readonly FieldEvent[], rule: RuleId): number[][] {
  if (rule === 0) return [];
  if (rule === 1) return events.filter(matchString).map((e) => [e.id]);
  if (rule === 2) return events.filter(matchNarrowed).map((e) => [e.id]);

  const alerts: number[][] = [];
  for (const launch of events) {
    if (!isPowerShell(launch) || !/-[eE](nc(oded?)?(C(ommand)?)?)?\s/.test(launch.cmd)) continue;
    const after = events.filter(
      (e) => e.guid === launch.guid && e.kind !== 'launch' && e.t >= launch.t && e.t - launch.t <= CORRELATION_WINDOW,
    );
    if (after.length) alerts.push([launch.id, ...after.map((e) => e.id)]);
  }
  return alerts;
}

export function clock(t: number): string {
  const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');
  return `09:${pad(t / 60)}:${pad(t % 60)}`;
}
