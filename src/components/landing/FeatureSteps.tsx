'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Mic, Scale, Target } from 'lucide-react';
import SectionAura from './SectionAura';

const STEPS = [
  {
    icon: Mic,
    title: 'Say it, don’t type it',
    description:
      'Speak your brief, deadline and weekly free hours. EquiTask extracts roles, hour caps and deliverables.',
    cardBg: 'bg-gradient-to-br from-indigo-600 to-violet-700',
  },
  {
    icon: Scale,
    title: 'Spot overload early',
    description:
      'Live utilization flags anyone above 100% and proposes a one-click swap that lifts team fairness.',
    cardBg: 'bg-gradient-to-br from-rose-600 to-pink-700',
  },
  {
    icon: Target,
    title: 'Ship one task at a time',
    description:
      'Each student sees a single priority task. Stuck? Request a swap and the AI rebalances the rest.',
    cardBg: 'bg-gradient-to-br from-emerald-600 to-teal-700',
  },
] as const;

export default function FeatureSteps() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="steps-heading" className="relative mx-auto max-w-6xl overflow-hidden px-4 pb-24 sm:px-6">
      <SectionAura variant="emerald" />
      <h2
        id="steps-heading"
        className="text-center font-display text-4xl font-extrabold tracking-[-0.05em] text-[var(--fg)] sm:text-5xl"
      >
        How it works
      </h2>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, description, cardBg }, i) => (
          <motion.article
            data-keep
            key={title}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={`group relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-3xl p-7 text-white shadow-lg ${cardBg}`}
          >
            <span className="relative z-10 font-display text-8xl font-extrabold leading-none tracking-[-0.06em] text-white/[0.12] transition-colors group-hover:text-white/25">
              0{i + 1}
            </span>
            <motion.div
              aria-hidden="true"
              animate={reduce ? undefined : { y: [0, -6, 0], rotate: [-6, -2, -6] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }}
              className="pointer-events-none select-none absolute -bottom-4 -right-4 text-white opacity-[0.14] transition-opacity duration-300 group-hover:opacity-[0.22]"
            >
              <Icon className="h-36 w-36" strokeWidth={1.25} />
            </motion.div>
            <div className="relative z-10">
              <h3 className="font-display text-2xl font-bold tracking-[-0.03em]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/85">{description}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
