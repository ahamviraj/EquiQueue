import { Flag, Hash, MessageSquare, Mic, ShieldCheck, Timer } from 'lucide-react';

const CELLS = [
  { icon: Hash, title: 'Zero-login rooms', text: 'Six characters and you’re in. Sync across tabs with no accounts, no setup.', span: 'lg:col-span-2' },
  { icon: Flag, title: 'Overload flags', text: 'Utilization = assigned hours ÷ free hours. Above 100% lights up rose.', span: '' },
  { icon: Timer, title: 'Focus Mode', text: 'Only the next task is visible. The queue stays calm.', span: '' },
  { icon: MessageSquare, title: 'Room chat + AI alerts', text: 'Blockers and rebalance notices appear inline, where the team already talks.', span: '' },
  { icon: ShieldCheck, title: 'Leader-verified MVP', text: 'Points land only after the leader verifies the work. No gaming the board.', span: 'lg:col-span-2' },
  { icon: Mic, title: 'Voice onboarding', text: 'No mic? Use the sample script or the manual form.', span: '' },
] as const;

export default function FeatureBento() {
  return (
    <section data-keep id="features" aria-labelledby="features-heading" className="mx-4 overflow-hidden rounded-[2rem] bg-[#D4F25A] sm:mx-6">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-10 sm:py-20">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#111315]/70">Features</p>
        <h2
          id="features-heading"
          className="mt-3 max-w-2xl font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-[#111315] sm:text-6xl"
        >
          Every member, every task.
        </h2>
        <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-[#111315]/15 bg-[#111315]/15 lg:grid-cols-4">
          {CELLS.map(({ icon: Icon, title, text, span }) => (
            <div key={title} className={`bg-[#D4F25A] p-6 transition-colors hover:bg-[#E3F98A] ${span}`}>
              <Icon className="h-5 w-5 text-[#111315]" aria-hidden="true" />
              <h3 className="mt-6 font-display text-xl font-bold tracking-[-0.03em] text-[#111315]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#111315]/70">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
