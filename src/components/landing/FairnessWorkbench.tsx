'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import SectionAura from './SectionAura';

export interface FairnessWorkbenchProps {
  onLaunchDemo: () => void;
}

type WorkbenchMode = 'before' | 'after';

interface MemberTelemetry {
  name: string;
  role: string;
  hoursLabel: string;
  barWidthPct: number;
  deltaPill: string;
  isOverloaded: boolean;
}

interface ModeSnapshot {
  fairnessScore: number;
  statusLabel: string;
  members: readonly MemberTelemetry[];
}

const SNAPSHOTS: Record<WorkbenchMode, ModeSnapshot> = {
  before: {
    fairnessScore: 66,
    statusLabel: '1 member overloaded',
    members: [
      { name: 'Leo Patel', role: 'Backend & Hosting', hoursLabel: '6.5h / 5h · 130%', barWidthPct: 100, deltaPill: 'Over capacity', isOverloaded: true },
      { name: 'Sam Chen', role: 'Research & QA', hoursLabel: '4.5h / 9h · 50%', barWidthPct: 50, deltaPill: '4.5h free', isOverloaded: false },
    ],
  },
  after: {
    fairnessScore: 95,
    statusLabel: '0 overloaded · +29% fairness',
    members: [
      { name: 'Leo Patel', role: 'Backend & Hosting', hoursLabel: '3.5h / 5h · 70%', barWidthPct: 70, deltaPill: '-3.0h load', isOverloaded: false },
      { name: 'Sam Chen', role: 'Research & QA', hoursLabel: '7.5h / 9h · 83%', barWidthPct: 83, deltaPill: '+3.0h balanced', isOverloaded: false },
    ],
  },
};

const AUTO_CYCLE_DELAY_MS = 2200;

export default function FairnessWorkbench({ onLaunchDemo }: FairnessWorkbenchProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<WorkbenchMode>('before');
  const [hasInteracted, setHasInteracted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (hasInteracted) return;
    timerRef.current = setTimeout(() => setMode('after'), AUTO_CYCLE_DELAY_MS);
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [hasInteracted]);

  const handleSelectMode = (next: WorkbenchMode) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHasInteracted(true);
    setMode(next);
  };

  const snapshot = SNAPSHOTS[mode];

  return (
    <section
      data-keep
      aria-labelledby="workbench-heading"
      className="bg-dark-grid relative mx-4 mt-20 overflow-hidden rounded-[2rem] bg-[var(--btn)] sm:mx-6"
    >
      <SectionAura variant="indigo" className="z-0" />
      <div className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-10 sm:py-24">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-text)]">
          One job
        </p>
        <h2
          id="workbench-heading"
          className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-white sm:text-6xl"
        >
          Equal task count isn&rsquo;t equal effort.
        </h2>
        <p className="mt-5 max-w-xl text-base text-white/60">
          Flip the switch. Same team, same tasks. One rebalance moves 3 hours from the overloaded
          member to the one with room.
        </p>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 overflow-hidden rounded-3xl border border-white/10 bg-[var(--panel)]"
        >
          <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white/50">
                Live sprint telemetry · Room AT9X2K
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <span className="font-display text-3xl font-extrabold tabular-nums tracking-[-0.04em] text-white">
                  {snapshot.fairnessScore}%
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                    mode === 'after' ? 'bg-[#10B981]/15 text-[#6EE7B7]' : 'bg-[#F43F5E]/15 text-[#FDA4AF]'
                  }`}
                >
                  {snapshot.statusLabel}
                </span>
              </div>
            </div>

            <div
              role="group"
              aria-label="Workload balancing comparison"
              className="inline-flex self-start rounded-full border border-white/10 bg-[var(--btn)] p-1"
            >
              {(
                [
                  { id: 'before', label: 'By Hand' },
                  { id: 'after', label: 'With EquiQueue AI' },
                ] as const
              ).map((option) => {
                const isActive = mode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectMode(option.id)}
                    className={`relative rounded-full px-4 py-2 font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 ${
                      isActive ? 'text-white' : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="workbench-mode-pill"
                        transition={
                          prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }
                        }
                        className="absolute inset-0 rounded-full bg-[var(--accent)]"
                      />
                    ) : null}
                    <span className="relative z-10">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            {snapshot.members.map((member) => (
              <div key={member.name} className="rounded-2xl border border-white/10 bg-[var(--btn)] p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-bold tracking-[-0.02em] text-white">{member.name}</p>
                    <p className="text-xs text-white/50">{member.role}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                      member.isOverloaded ? 'bg-[#F43F5E]/15 text-[#FDA4AF]' : 'bg-[#10B981]/15 text-[#6EE7B7]'
                    }`}
                  >
                    {member.deltaPill}
                  </span>
                </div>
                <p className="mt-5 font-mono text-xs font-semibold tabular-nums text-white/80">{member.hoursLabel}</p>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={false}
                    animate={{ width: `${member.barWidthPct}%` }}
                    transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full rounded-full ${member.isOverloaded ? 'bg-[#F43F5E]' : 'bg-[#10B981]'}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-start justify-between gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <p className="text-xs text-white/50">Same math runs live in the demo room, with approve / reject.</p>
            <button
              type="button"
              onClick={onLaunchDemo}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
            >
              Open this room in Live Demo
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
