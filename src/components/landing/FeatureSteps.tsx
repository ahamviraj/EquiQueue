'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Mic, Scale, Target } from 'lucide-react';

const STEPS = [
  {
    icon: Mic,
    title: 'Say it, don’t type it',
    description:
      'Speak your brief, deadline and weekly free hours. EquiTask extracts roles, hour caps and deliverables.',
  },
  {
    icon: Scale,
    title: 'Spot overload early',
    description:
      'Live utilization flags anyone above 100% and proposes a one-click swap that lifts team fairness.',
  },
  {
    icon: Target,
    title: 'Ship one task at a time',
    description:
      'Each student sees a single priority task. Stuck? Request a swap and the AI rebalances the rest.',
  },
] as const;

export default function FeatureSteps() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="steps-heading" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <h2
        id="steps-heading"
        className="text-center font-display text-4xl font-extrabold tracking-[-0.05em] text-[var(--fg)] sm:text-5xl"
      >
        How it works
      </h2>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, description }, i) => (
          <motion.article
            data-keep
            key={title}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="group relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-3xl bg-[var(--btn)] p-7 text-white"
          >
            <span className="font-display text-8xl font-extrabold leading-none tracking-[-0.06em] text-white/[0.06] transition-colors group-hover:text-[var(--accent-text)]/25">
              0{i + 1}
            </span>
            <div>
              <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-2xl font-bold tracking-[-0.03em]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">{description}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
