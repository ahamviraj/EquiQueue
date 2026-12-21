'use client';

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { applyRebalanceProposal, calculateFairnessSummary } from '@/lib/fairness';
import type {
  FairnessSummary,
  RebalanceProposal,
  TaskItem,
  TaskStatus,
  TeamMember,
} from '@/types/workload';

interface UtilizationPanelProps {
  fairness: FairnessSummary;
  isRebalancing?: boolean;
  onTriggerRebalance: () => void;
}

export function UtilizationPanel({
  fairness,
  isRebalancing = false,
  onTriggerRebalance,
}: UtilizationPanelProps) {
  const fairnessBadgeClass =
    fairness.fairnessScore >= 85
      ? 'bg-emerald-500/15 text-emerald-300'
      : fairness.fairnessScore >= 70
        ? 'bg-amber-500/15 text-amber-300'
        : 'bg-rose-500/15 text-rose-300';

  return (
    <section className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-base font-bold tracking-tight text-[var(--fg)]">
              Team Utilization &amp; Fairness
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${fairnessBadgeClass}`}
            >
              {fairness.fairnessScore}%
            </span>
          </div>
          <p className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
            Fairness = Avg(U) / Max(U) ·{' '}
            {fairness.overloadedCount > 0 ? (
              <span className="font-semibold text-rose-300">
                {fairness.overloadedCount} overloaded
              </span>
            ) : (
              <span className="font-semibold text-emerald-300">All balanced</span>
            )}
          </p>
        </div>

        <button
          type="button"
          disabled={isRebalancing}
          onClick={onTriggerRebalance}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--btn)] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[var(--btn-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {isRebalancing ? 'Analyzing...' : 'Run AI Rebalance'}
        </button>
      </div>

      <div className="mt-4 space-y-3.5">
        {fairness.members.map((member) => {
          const pct = Math.round(member.utilization * 100);
          const barWidth = Math.min(100, Math.max(4, pct));

          const barColor = member.isOverloaded
            ? 'bg-rose-500'
            : member.isApproachingCapacity
              ? 'bg-amber-500'
              : 'bg-emerald-500';

          const badgeClass = member.isOverloaded
            ? 'bg-rose-500/15 text-rose-300'
            : member.isApproachingCapacity
              ? 'bg-amber-500/15 text-amber-300'
              : 'bg-emerald-500/15 text-emerald-300';

          const badgeLabel = member.isOverloaded
            ? 'OVERLOADED'
            : member.isApproachingCapacity
              ? 'Near Cap'
              : 'Balanced';

          return (
            <div key={member.memberId} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate font-semibold text-[var(--fg)]">
                    {member.name}
                  </span>
                  <span className="hidden truncate text-[var(--muted)] sm:inline">
                    {member.designation}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-xs tabular-nums text-[var(--muted)]">
                    {member.assignedHours}h / {member.weeklyFreeHours}h ({pct}%)
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badgeClass}`}
                  >
                    {badgeLabel}
                  </span>
                </div>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--track)]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface RebalanceDiffCardProps {
  proposal: RebalanceProposal | null;
  members: TeamMember[];
  tasks: TaskItem[];
  isLeader: boolean;
  isApplying?: boolean;
  onApprove: () => void;
  onReject: () => void;
  onSwitchToLeader: () => void;
}

export function RebalanceDiffCard({
  proposal,
  members,
  tasks,
  isLeader,
  isApplying = false,
  onApprove,
  onReject,
  onSwitchToLeader,
}: RebalanceDiffCardProps) {
  if (!proposal) {
    return null;
  }

  const beforeSummary = calculateFairnessSummary(members, tasks);
  const simulatedTasks = applyRebalanceProposal(tasks, proposal);
  const afterSummary = calculateFairnessSummary(members, simulatedTasks);

  const affectedIds = new Set<string>();
  for (const move of proposal.moves) {
    affectedIds.add(move.fromId);
    affectedIds.add(move.toId);
  }

  const beforeAffected = beforeSummary.members.filter((m) =>
    affectedIds.has(m.memberId)
  );
  const afterAffected = afterSummary.members.filter((m) =>
    affectedIds.has(m.memberId)
  );

  return (
    <section className="rounded-3xl border border-[var(--accent)]/25 bg-[var(--card)] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-soft-fg)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI Rebalance Proposal
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold tabular-nums text-emerald-300">
          {proposal.fairnessBefore}% <ArrowRight className="h-3 w-3" aria-hidden="true" />{' '}
          {proposal.fairnessAfter}% Fairness
        </span>
      </div>

      <p className="mt-2.5 text-sm text-[var(--muted)]">{proposal.reason}</p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
            Before (Overloaded)
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-[var(--fg)]">
            {beforeAffected.map((m) => (
              <li key={m.memberId} className="flex items-center justify-between tabular-nums">
                <span className="font-medium">{m.name}</span>
                <span className="font-mono font-semibold text-rose-300">
                  {m.assignedHours}h / {m.weeklyFreeHours}h ({Math.round(m.utilization * 100)}%)
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            After AI Swap
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-[var(--fg)]">
            {afterAffected.map((m) => (
              <li key={m.memberId} className="flex items-center justify-between tabular-nums">
                <span className="font-medium">{m.name}</span>
                <span className="font-mono font-semibold text-emerald-300">
                  {m.assignedHours}h / {m.weeklyFreeHours}h ({Math.round(m.utilization * 100)}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-3.5 rounded-xl bg-[var(--sunken)] px-3.5 py-2.5 text-xs text-[var(--fg)]">
        <ul className="space-y-1">
          {proposal.moves.map((move) => (
            <li key={move.taskId} className="font-medium">
              Move &ldquo;{move.taskTitle}&rdquo; ({move.estimatedHours}h) from{' '}
              <span className="font-semibold text-rose-300">{move.fromName}</span>{' '}
              &rarr;{' '}
              <span className="font-semibold text-emerald-300">{move.toName}</span>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-[11px] text-[var(--muted)]">
          Completed and locked work is untouched.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {isLeader ? (
          <>
            <button
              type="button"
              disabled={isApplying}
              onClick={onApprove}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {isApplying ? 'Applying...' : 'Approve & Rebalance Team'}
            </button>
            <button
              type="button"
              disabled={isApplying}
              onClick={onReject}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] px-4 py-2 text-sm font-semibold text-[var(--fg)] transition-colors hover:bg-[var(--sunken)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Reject
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onSwitchToLeader}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--accent-soft-fg)] transition-colors hover:bg-[var(--accent-soft)]/80"
          >
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            Switch to Leader to Approve
          </button>
        )}
      </div>
    </section>
  );
}

interface TaskMatrixProps {
  tasks: TaskItem[];
  members: TeamMember[];
}

function getStatusPill(status: TaskStatus, deferred?: boolean): { label: string; className: string } {
  if (deferred) {
    return { label: 'Deferred', className: 'bg-slate-500/15 text-slate-300' };
  }
  switch (status) {
    case 'blocked':
      return { label: 'Swap Requested', className: 'bg-rose-500/15 text-rose-300' };
    case 'pending_review':
      return { label: 'Pending Review', className: 'bg-amber-500/15 text-amber-300' };
    case 'done':
      return { label: 'Verified', className: 'bg-emerald-500/15 text-emerald-300' };
    case 'in_progress':
    case 'todo':
    default:
      return { label: 'Active', className: 'bg-[var(--accent-soft)] text-[var(--accent-soft-fg)]' };
  }
}

export function TaskMatrix({ tasks, members }: TaskMatrixProps) {
  const memberNameById = new Map(members.map((m) => [m.id, m.name]));

  return (
    <section className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-bold tracking-tight text-[var(--fg)]">
          Project Task Matrix
        </h3>
        <span className="text-xs font-medium tabular-nums text-[var(--muted)]">
          {tasks.length} tasks
        </span>
      </div>

      {tasks.length === 0 ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--sunken)] p-4 text-xs text-[var(--muted)]">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          No tasks in this room yet.
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
          {tasks.map((task) => {
            const assigneeName = memberNameById.get(task.assigneeId) ?? 'Unassigned';
            const pill = getStatusPill(task.status, task.deferred);

            return (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-1"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--fg)]">
                    {task.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {assigneeName} ·{' '}
                    <span className="tabular-nums">{task.estimatedHours}h</span> · Due{' '}
                    <span className="tabular-nums">{task.dueDate}</span>
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${pill.className}`}
                >
                  {pill.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
