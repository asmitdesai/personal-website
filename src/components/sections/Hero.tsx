'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EventField } from './EventField';
import { usePrefersReducedMotion } from '@/components/ui/usePrefersReducedMotion';
import { generateField, runRule, type RuleId } from '@/lib/field';

const RULES: Array<{ id: RuleId; name: string; test: string }> = [
  { id: 1, name: 'Match a string', test: 'Command line contains “-enc”' },
  { id: 2, name: 'Match more strings', test: 'Also a hidden window and an unusual parent' },
  { id: 3, name: 'Match behaviour', test: 'Encoded launch, then network or LSASS within 30s' },
];
const AUTOPLAY_MS = [1600, 3400, 3400];

export function Hero() {
  const reduced = usePrefersReducedMotion();
  const events = useMemo(() => generateField(), []);
  const counts = useMemo(() => RULES.map(({ id }) => runRule(events, id).length), [events]);
  const stage = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<RuleId>(0);
  const [touched, setTouched] = useState(false);
  const rule: RuleId = reduced && !touched ? 3 : step;

  // Play the three rules once, then leave it to the visitor.
  useEffect(() => {
    if (touched || reduced || step === 3) return;
    const timer = setTimeout(() => setStep((step + 1) as RuleId), AUTOPLAY_MS[step]);
    return () => clearTimeout(timer);
  }, [step, touched, reduced]);

  return (
    <section className="relative isolate flex min-h-[max(100svh,720px)] flex-col overflow-hidden pt-16">
      <EventField events={events} rule={rule} stage={stage} still={reduced} />

      <div className="wrap pointer-events-none relative grid flex-1 grid-rows-[auto_minmax(300px,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-1">
        <div className="pt-12 lg:self-center lg:pb-16 lg:pt-8">
          <h1 className="display text-[clamp(2.25rem,3.7vw,3.375rem)] lg:![text-wrap:wrap]">
            Asmit Desai builds detections that catch behaviour, not strings.
          </h1>
          <p className="mt-6 max-w-[42ch] text-[1.0625rem] text-fg-2">
            Cybersecurity engineer intern at SecPod and student at PES University, Bengaluru. I run a
            production SIEM, test products for weaknesses, and write open-source tools that find
            attackers on Linux machines.
          </p>
          <div className="pointer-events-auto mt-8 flex w-fit flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="#work" className="button">See my work</Link>
            <Link href="/about" className="link">About me</Link>
          </div>
        </div>
        <div ref={stage} data-stage />
      </div>

      <div className="wrap relative pb-8">
        <div
          role="group"
          aria-label="Detection rule to run on the simulated events"
          className="grid border-t border-border-hover md:grid-cols-3"
        >
          {RULES.map(({ id, name, test }, i) => {
            const active = rule === id;
            return (
              <button
                key={id}
                type="button"
                data-rule={id}
                aria-pressed={active}
                onClick={() => { setTouched(true); setStep(id); }}
                className="rule-button"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-medium">{name}</span>
                  <span className={`text-sm tabular-nums ${active && id === 3 ? 'text-accent' : 'text-fg-2'}`}>
                    {counts[i]} {counts[i] === 1 ? 'alert' : 'alerts'}
                    {id === 3 ? ', the attack' : ', all false'}
                  </span>
                </span>
                <span className="mt-1 hidden text-sm text-muted sm:block">{test}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-4 max-w-[90ch] text-sm text-muted">
          One hour of simulated Windows events, {events.length.toLocaleString('en-US')} in all, wound into a spiral.
          One attack is in there.{' '}
          <Link href="/writeups/security/alert-fatigue-rule-writing-not-headcount" className="link">
            Read why the first two rules miss it
          </Link>
        </p>
      </div>
    </section>
  );
}
