'use client';

import { CalendarClock, Gauge, Mic, Sparkles, Trophy, Users, Wrench, Zap, Scale } from 'lucide-react';

const NEEDS = [
  { icon: Mic, label: 'Voice brief' },
  { icon: CalendarClock, label: 'Deadlines' },
  { icon: Gauge, label: 'Free hours' },
  { icon: Wrench, label: 'Skills' },
];
const BALANCES = [
  { icon: Zap, label: 'Focus queue' },
  { icon: Users, label: 'Rebalance diff' },
  { icon: Scale, label: 'Fairness score' },
  { icon: Trophy, label: 'MVP board' },
];

/** Animated connector. `dir` is the direction packets travel. */
function Connector({ dir, delay = 0 }: { dir: 'forward' | 'back'; delay?: number }) {
  const horizontal = dir === 'forward' ? 'dot-x' : 'dot-x-rev';
  const vertical = dir === 'forward' ? 'dot-y' : 'dot-y-rev';
  return (
    <>
      <div aria-hidden="true" className="relative hidden h-10 flex-1 md:block">
        <div className="absolute left-0 right-0 top-1/2 border-t-2 border-dashed border-[var(--accent)]/60" />
        <span className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-text)] shadow-[0_0_14px_var(--accent)]`} style={{ animation: `${horizontal} 2.4s ${delay}s linear infinite` }} />
        <span className={`absolute top-1/2 h-0 w-0 -translate-y-1/2 border-y-[6px] border-y-transparent ${dir === 'forward' ? 'right-0 border-l-[9px] border-l-[var(--accent)]' : 'left-0 border-r-[9px] border-r-[var(--accent)]'}`} />
      </div>
      <div aria-hidden="true" className="relative mx-auto h-14 w-10 md:hidden">
        <div className="absolute bottom-0 left-1/2 top-0 border-l-2 border-dashed border-[var(--accent)]/60" />
        <span className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-text)] shadow-[0_0_14px_var(--accent)]" style={{ animation: `${vertical} 2.4s ${delay}s linear infinite` }} />
      </div>
    </>
  );
}

function Panel({ title, sub, items }: { title: string; sub: string; items: typeof NEEDS }) {
  return (
    <div className="w-full rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5 md:w-64 md:shrink-0">
      <h3 className="font-display text-lg font-extrabold tracking-[-0.03em] text-[var(--fg)]">{title}</h3>
      <p className="text-xs text-[var(--muted)]">{sub}</p>
      <ul className="mt-4 space-y-2">
        {items.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2.5 rounded-xl bg-[var(--sunken)] px-3 py-2.5 text-sm font-semibold text-[var(--fg)]"><Icon className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />{label}</li>
        ))}
      </ul>
    </div>
  );
}

export default function SystemDiagram() {
  return (
    <section id="how" aria-labelledby="system-heading" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="system-heading" className="font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-[var(--fg)] sm:text-5xl">Messy inputs in. A fair plan out.</h2>
        <p className="mt-4 text-base text-[var(--muted)]">What your team needs flows into the AI, and the AI hands back balanced work.</p>
      </div>
      <div className="mt-12 flex flex-col items-center md:flex-row md:items-center">
        <Panel title="User needs" sub="What the team tells us" items={NEEDS} />
        <Connector dir="forward" />
        <div className="node-glow relative flex h-32 w-32 shrink-0 flex-col items-center justify-center rounded-full border border-[var(--accent)]/60 bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-900/40">
          <Sparkles className="h-7 w-7" aria-hidden="true" />
          <span className="mt-1 font-display text-2xl font-extrabold">AI</span>
          <span className="text-[10px] font-semibold text-white/80">Fairness engine</span>
        </div>
        <Connector dir="back" delay={1.2} />
        <Panel title="Balances" sub="What everyone gets back" items={BALANCES} />
      </div>
    </section>
  );
}
