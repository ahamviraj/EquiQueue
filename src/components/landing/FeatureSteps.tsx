'use client';

import { motion, useReducedMotion } from 'motion/react';

interface FeatureStep {
  code: string;
  title: string;
  description: string;
}

const FEATURE_STEPS: readonly FeatureStep[] = [
  {
    code: '01 · VOICE / BRIEF',
    title: 'Capture team & hours in 30 seconds',
    description:
      'Speak or paste your capstone brief and member availability. EquiTask extracts roles, weekly hour caps, and deliverables automatically.',
  },
  {
    code: '02 · AI FAIRNESS ENGINE',
    title: 'Spot overload before burnout hits',
    description:
      'Real-time utilization telemetry flags anyone above 100% capacity and proposes one-click task swaps that lift team fairness.',
  },
  {
    code: '03 · FOCUS MODE',
    title: 'Ship one calm task at a time',
    description:
      'Each student gets a distraction-free Focus Queue with built-in timer, blocker handoff, and instant room sync via 6-char code.',
  },
];

export default function FeatureSteps() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section aria-labelledby="feature-steps-heading" className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B83B0E]">
            How EquiTask Works
          </p>
          <h2
            id="feature-steps-heading"
            className="mt-1 font-display text-2xl font-bold tracking-tight text-[#111315] sm:text-3xl"
          >
            From chaotic group chat to fair execution
          </h2>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {FEATURE_STEPS.map((step, index) => (
          <motion.article
            key={step.code}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }
            }
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div>
              <span className="inline-flex rounded-full border border-[#D94814]/20 bg-[#FFF0EB] px-3 py-1 font-mono text-[11px] font-semibold tracking-tight text-[#B83B0E]">
                {step.code}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[#111315]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                {step.description}
              </p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
