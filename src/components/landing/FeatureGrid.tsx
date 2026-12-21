'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Flag, Hash, MessageSquare, Mic, ShieldCheck, Timer } from 'lucide-react';

export const FEATURES = [
  {
    icon: Hash,
    title: 'Zero-friction rooms',
    text: 'Six characters and you’re in. Rooms sync across tabs with no setup.',
    cardClass: 'bg-gradient-to-br from-[#D4F25A]/20 via-[var(--card)] to-[var(--card)] border-[#4A5E00]/30',
    doodleClass: 'text-[var(--brand-lime-deep)]',
  },
  {
    icon: Flag,
    title: 'Overload flags',
    text: 'Utilization is assigned hours ÷ free hours. Above 100% lights up rose.',
    cardClass: 'bg-gradient-to-br from-rose-500/15 via-[var(--card)] to-[var(--card)] border-rose-500/30',
    doodleClass: 'text-rose-400',
  },
  {
    icon: Timer,
    title: 'Focus Mode',
    text: 'Only the next task is visible, so the queue stays calm.',
    cardClass: 'bg-gradient-to-br from-sky-500/15 via-[var(--card)] to-[var(--card)] border-sky-500/30',
    doodleClass: 'text-sky-400',
  },
  {
    icon: MessageSquare,
    title: 'Room chat + AI alerts',
    text: 'Blockers and rebalance notices appear inline, where the team already talks.',
    cardClass: 'bg-gradient-to-br from-emerald-500/15 via-[var(--card)] to-[var(--card)] border-emerald-500/30',
    doodleClass: 'text-emerald-500',
  },
  {
    icon: ShieldCheck,
    title: 'Leader-verified MVP',
    text: 'Points land only after the leader verifies the work.',
    cardClass: 'bg-gradient-to-br from-emerald-500/15 via-[var(--card)] to-[var(--card)] border-emerald-500/30',
    doodleClass: 'text-emerald-400',
  },
  {
    icon: Mic,
    title: 'Voice onboarding',
    text: 'Speak the brief, or use the sample script and the manual form.',
    cardClass: 'bg-gradient-to-br from-amber-500/15 via-[var(--card)] to-[var(--card)] border-amber-500/30',
    doodleClass: 'text-amber-400',
  },
] as const;

export default function FeatureGrid() {
  const reduce = useReducedMotion();

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map(({ icon: Icon, title, text, cardClass, doodleClass }, i) => (
        <li
          key={title}
          className={`group relative overflow-hidden rounded-3xl border p-6 shadow-sm ${cardClass}`}
        >
          <motion.div
            aria-hidden="true"
            animate={reduce ? undefined : { y: [0, -6, 0], rotate: [-6, -2, -6] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.45 }}
            className={`pointer-events-none select-none absolute -bottom-4 -right-4 opacity-[0.10] transition-opacity duration-300 group-hover:opacity-[0.18] ${doodleClass}`}
          >
            <Icon className="h-32 w-32" strokeWidth={1.25} />
          </motion.div>
          <div className="relative z-10">
            <h3 className="font-display text-xl font-bold tracking-[-0.03em] text-[var(--fg)]">{title}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
