'use client';

import React, { useMemo } from 'react';
import { CheckCircle2, Clock, ShieldCheck, Trophy } from 'lucide-react';
import type { TaskItem, TeamMember } from '@/types/workload';

export interface MvpLeaderboardProps {
  members: TeamMember[];
  tasks: TaskItem[];
  activeMember: TeamMember;
  onVerifyTask: (taskId: string) => void;
  onSwitchToLeader: () => void;
}

export default function MvpLeaderboard({
  members,
  tasks,
  activeMember,
  onVerifyTask,
  onSwitchToLeader,
}: MvpLeaderboardProps) {
  const memberById = useMemo(
    () => new Map(members.map((member) => [member.id, member])),
    [members]
  );

  const pendingTasks = useMemo(
    () => tasks.filter((task) => task.status === 'pending_review'),
    [tasks]
  );

  const rankedMembers = useMemo(
    () => [...members].sort((a, b) => b.score - a.score),
    [members]
  );

  const isLeader = activeMember.role === 'leader';

  return (
    <section
      aria-label="Verification gate and MVP leaderboard"
      className="bg-[var(--card)] rounded-3xl border border-[var(--border-hairline)] shadow-sm p-5 space-y-5"
    >
      {/* Pending Leader Review Queue */}
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--accent-soft-fg)]" />
            <h3 className="font-display text-base font-bold tracking-tight text-[var(--fg)]">
              Verification Gate
            </h3>
          </div>
          <span
            className={`text-xs font-semibold tabular-nums px-2.5 py-0.5 rounded-full border ${
              pendingTasks.length > 0
                ? 'bg-amber-500/15 text-[var(--status-amber)] border-amber-500/30'
                : 'bg-emerald-500/15 text-[var(--status-emerald)] border-emerald-500/30'
            }`}
          >
            {pendingTasks.length} pending
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {pendingTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--sunken)]/70 px-4 py-4 text-center text-sm text-[var(--muted)]">
              All submitted tasks have been verified.
            </div>
          ) : (
            pendingTasks.map((task) => {
              const assignee = memberById.get(task.assigneeId);
              const pts = task.points ?? 25;

              return (
                <div
                  key={task.id}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)]/70 p-3.5 flex flex-col gap-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[var(--fg)]">
                        {task.title}
                      </p>
                      <p className="text-xs text-[var(--muted)] mt-0.5">
                        Submitted by{' '}
                        <span className="font-semibold text-[var(--fg)]">
                          {assignee?.name ?? 'Team Member'}
                        </span>
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums px-2.5 py-1 rounded-full bg-amber-500/15 text-[var(--status-amber)] border border-amber-500/30">
                      <Clock className="w-3 h-3" />
                      +{pts} pts locked until verified
                    </span>
                  </div>

                  <div className="flex justify-end">
                    {isLeader ? (
                      <button
                        type="button"
                        onClick={() => onVerifyTask(task.id)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm transition-colors tabular-nums"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Verify +{pts}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onSwitchToLeader}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] text-[var(--accent-soft-fg)] hover:bg-[var(--accent-soft)]/80 transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Switch to Leader to Verify
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Verified MVP Standings */}
      <div className="pt-4 border-t border-[var(--border-hairline)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[var(--accent-soft-fg)]" />
            <h3 className="font-display text-base font-bold tracking-tight text-[var(--fg)]">
              Verified MVP Standings
            </h3>
          </div>
          <span className="text-xs text-[var(--muted)]">Leader-verified only</span>
        </div>

        <div className="space-y-2">
          {rankedMembers.map((member, index) => {
            const isTop = index === 0;

            return (
              <div
                key={member.id}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                  isTop
                    ? 'bg-[var(--accent-soft)]/70 border-[var(--accent)]/25'
                    : 'bg-[var(--sunken)]/70 border-[var(--border-hairline)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                      isTop
                        ? 'bg-[var(--btn)] text-[var(--accent-text)]'
                        : 'bg-[var(--card)] text-[var(--muted)] border border-[var(--border-hairline)]'
                    }`}
                  >
                    {isTop ? <Trophy className="w-3.5 h-3.5" /> : `#${index + 1}`}
                  </span>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--fg)] truncate">
                      {member.name}
                    </p>
                    <p className="text-xs text-[var(--muted)] truncate">
                      {member.designation}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-sm font-bold tabular-nums shrink-0 px-2.5 py-1 rounded-full ${
                    isTop
                      ? 'bg-emerald-500/15 text-[var(--status-emerald)] border border-emerald-500/30'
                      : 'text-[var(--status-emerald)]'
                  }`}
                >
                  {member.score} pts
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
