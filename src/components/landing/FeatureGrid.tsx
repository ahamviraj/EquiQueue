import { Flag, Hash, MessageSquare, Mic, ShieldCheck, Timer } from 'lucide-react';

export const FEATURES = [
  { icon: Hash, title: 'Zero-friction rooms', text: 'Six characters and you’re in. Rooms sync across tabs with no setup.' },
  { icon: Flag, title: 'Overload flags', text: 'Utilization is assigned hours ÷ free hours. Above 100% lights up rose.' },
  { icon: Timer, title: 'Focus Mode', text: 'Only the next task is visible, so the queue stays calm.' },
  { icon: MessageSquare, title: 'Room chat + AI alerts', text: 'Blockers and rebalance notices appear inline, where the team already talks.' },
  { icon: ShieldCheck, title: 'Leader-verified MVP', text: 'Points land only after the leader verifies the work.' },
  { icon: Mic, title: 'Voice onboarding', text: 'Speak the brief, or use the sample script and the manual form.' },
] as const;

export default function FeatureGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map(({ icon: Icon, title, text }) => (
        <li key={title} className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-text)]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
          <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.03em] text-[var(--fg)]">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{text}</p>
        </li>
      ))}
    </ul>
  );
}
