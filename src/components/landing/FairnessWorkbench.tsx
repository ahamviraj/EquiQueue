'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Scale } from 'lucide-react';

export interface FairnessWorkbenchProps {
  onLaunchDemo: () => void;
}

type WorkbenchMode = 'before' | 'after';

interface MemberTelemetry {
  name: string;
  role: string;
  hoursLabel: string;
  utilizationPct: number;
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
      {
        name: 'Leo Patel',
        role: 'Backend & Hosting',
        hoursLabel: '6.5h / 5h (130%)',
        utilizationPct: 130,
        barWidthPct: 100,
        deltaPill: 'Over capacity',
        isOverloaded: true,
      },
      {
        name: 'Sam Chen',
        role: 'Research & QA',
        hoursLabel: '4.5h / 9h (50%)',
        utilizationPct: 50,
        barWidthPct: 50,
        deltaPill: '4.5h free',
        isOverloaded: false,
      },
    ],
  },
  after: {
    fairnessScore: 95,
    statusLabel: '0 overloaded · +29% Fairness',
    members: [
      {
        name: 'Leo Patel',
        role: 'Backend & Hosting',
        hoursLabel: '3.5h / 5h (70%)',
        utilizationPct: 70,
        barWidthPct: 70,
        deltaPill: '-3.0h load',
        isOverloaded: false,
      },
      {
        name: 'Sam Chen',
        role: 'Research & QA',
        hoursLabel: '7.5h / 9h (83%)',
        utilizationPct: 83,
        barWidthPct: 83,
        deltaPill: '+3.0h balanced',
        isOverloaded: false,
      },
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
    if (hasInteracted) {
      return;
    }

    timerRef.current = setTimeout(() => {
      setMode('after');
    }, AUTO_CYCLE_DELAY_MS);

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [hasInteracted]);

  const handleSelectMode = (nextMode: WorkbenchMode) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHasInteracted(true);
    setMode(nextMode);
  };

  const snapshot = SNAPSHOTS[mode];

  return (
    <section aria-label="Interactive Fairness Workbench" className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 28 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl border border-[var(--border-hairline)] bg-[#E6E5E0]/75 p-3 shadow-sm sm:p-5"
      >
        <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white">
          <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0EB] text-[#D94814]">
                <Scale className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                  Live Sprint Telemetry · Room AT9X2K
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-bold tabular-nums text-[#111315]">
                    {snapshot.fairnessScore}% Fairness
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                      mode === 'after'
                        ? 'bg-[#10B981]/10 text-[#047857]'
                        : 'bg-[#F43F5E]/10 text-[#BE123C]'
                    }`}
                  >
                    {snapshot.statusLabel}
                  </span>
                </div>
              </div>
            </div>

            <div
              role="group"
              aria-label="Workload balancing comparison"
              className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[#F7F6F2] p-1"
            >
              {(
                [
                  { id: 'before', label: 'By Hand · 66% Fairness' },
                  { id: 'after', label: 'With EquiTask AI · 95% Fairness' },
                ] as const
              ).map((option) => {
                const isActive = mode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectMode(option.id)}
                    className={`relative rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94814]/40 ${
                      isActive ? 'text-white' : 'text-[#52525B] hover:text-[#111315]'
                    }`}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="workbench-mode-pill"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 34 }
                        }
                        className="absolute inset-0 rounded-full bg-[#111315]"
                      />
                    ) : null}
                    <span className="relative z-10">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
            {snapshot.members.map((member) => {
              const barColor = member.isOverloaded ? 'bg-[#F43F5E]' : 'bg-[#10B981]';
              const badgeColor = member.isOverloaded
                ? 'bg-[#F43F5E]/10 text-[#BE123C]'
                : 'bg-[#10B981]/10 text-[#047857]';

              return (
                <div
                  key={member.name}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[#F7F6F2]/60 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-base font-bold text-[#111315]">
                        {member.name}
                      </p>
                      <p className="text-xs font-medium text-[#52525B]">{member.role}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${badgeColor}`}
                    >
                      {member.deltaPill}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between font-mono text-xs font-semibold tabular-nums text-[#111315]">
                    <span>Weekly Load</span>
                    <span>{member.hoursLabel}</span>
                  </div>

                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E6E5E0]">
                    <motion.div
                      initial={false}
                      animate={{ width: `${member.barWidthPct}%` }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                      }
                      className={`h-full rounded-full ${barColor}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-start justify-between gap-3 border-t border-[var(--border-hairline)] bg-[#F7F6F2]/70 px-4 py-3.5 sm:flex-row sm:items-center sm:px-6">
            <p className="text-xs text-[#52525B]">
              One AI rebalance shifts 3.0h from overloaded Backend &amp; Hosting to available Research &amp; QA.
            </p>
            <button
              type="button"
              onClick={onLaunchDemo}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#111315] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#B83B0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94814]/50"
            >
              Open This Room in Live Demo
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
