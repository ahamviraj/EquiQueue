'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { TaskItem, TeamMember } from '@/types/workload';

interface FocusTaskCardProps {
  member: TeamMember;
  tasks: TaskItem[];
  isRebalancing?: boolean;
  onMarkDone: (taskId: string) => void;
  onRequestSwap: (taskId: string, reason?: string) => void;
}

const ACTIVE_STATUS_RANK: Record<string, number> = {
  blocked: 0,
  in_progress: 1,
  todo: 2,
};

function sortPriorityTasks(tasks: TaskItem[]): TaskItem[] {
  return [...tasks].sort((a, b) => {
    const rankA = ACTIVE_STATUS_RANK[a.status] ?? 99;
    const rankB = ACTIVE_STATUS_RANK[b.status] ?? 99;
    if (rankA !== rankB) {
      return rankA - rankB;
    }
    return a.dueDate.localeCompare(b.dueDate);
  });
}

function formatComplexity(complexity: TaskItem['complexity']): string {
  return complexity.charAt(0).toUpperCase() + complexity.slice(1);
}

export default function FocusTaskCard({
  member,
  tasks,
  isRebalancing = false,
  onMarkDone,
  onRequestSwap,
}: FocusTaskCardProps) {
  const [swapNote, setSwapNote] = useState('');

  const memberTasks = tasks.filter((task) => task.assigneeId === member.id);
  const activeTasks = sortPriorityTasks(
    memberTasks.filter(
      (task) =>
        task.status === 'in_progress' ||
        task.status === 'blocked' ||
        task.status === 'todo'
    )
  );

  const priorityTask = activeTasks[0] ?? null;
  const queuedCount = Math.max(0, activeTasks.length - 1);
  const pendingReviewCount = memberTasks.filter(
    (task) => task.status === 'pending_review'
  ).length;
  const doneCount = memberTasks.filter((task) => task.status === 'done' && !task.deferred).length;

  const handleRequestSwap = () => {
    if (!priorityTask) return;
    const trimmed = swapNote.trim();
    onRequestSwap(priorityTask.id, trimmed.length > 0 ? trimmed : undefined);
    setSwapNote('');
  };

  if (!priorityTask) {
    return (
      <section className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Focus Queue Clear
            </span>
            <h2 className="mt-3 font-display text-xl font-bold tracking-tight text-[var(--fg)]">
              Nice work, {member.name.split(' ')[0]}! All active tasks are cleared.
            </h2>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              {pendingReviewCount > 0
                ? `${pendingReviewCount} task${pendingReviewCount > 1 ? 's' : ''} awaiting Leader verification · ${doneCount} verified.`
                : `${doneCount} task${doneCount === 1 ? '' : 's'} verified and scored on the MVP leaderboard.`}
            </p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
      </section>
    );
  }

  const isSwapRequested = priorityTask.status === 'blocked';
  const rewardPoints = priorityTask.points ?? 20;

  return (
    <section className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isSwapRequested
                ? 'bg-rose-500/15 text-rose-300'
                : 'bg-[var(--accent-soft)] text-[var(--accent-soft-fg)]'
            }`}
          >
            {isSwapRequested ? (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isSwapRequested ? 'Swap Requested' : 'Priority #1'}
          </span>

          {priorityTask.requiredSkill && (
            <span className="rounded-md bg-[var(--sunken)] px-2.5 py-1 text-xs font-medium text-[var(--fg)]">
              {priorityTask.requiredSkill}
            </span>
          )}

          <span className="inline-flex items-center gap-1 rounded-md bg-[var(--sunken)] px-2.5 py-1 text-xs font-medium tabular-nums text-[var(--fg)]">
            <Clock className="h-3 w-3 text-[var(--muted)]" aria-hidden="true" />
            {priorityTask.estimatedHours}h · {formatComplexity(priorityTask.complexity)}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-[var(--muted)]">
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          Due {priorityTask.dueDate}
        </span>
      </div>

      <div className="mt-4">
        <h2 className="font-display text-xl font-bold tracking-tight text-[var(--fg)]">
          {priorityTask.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
          {priorityTask.description}
        </p>
      </div>

      {isSwapRequested && priorityTask.blockedReason && (
        <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-300">
          Blocker note: {priorityTask.blockedReason}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
        <p className="text-xs font-semibold tabular-nums text-emerald-300">
          +{rewardPoints} MVP pts upon Leader verification
        </p>
        {queuedCount > 0 && (
          <p className="text-xs text-[var(--muted)]">
            ({queuedCount} more queued — hidden to keep focus)
          </p>
        )}
      </div>

      <div className="mt-4 space-y-2.5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={isRebalancing}
            onClick={() => onMarkDone(priorityTask.id)}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--btn)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--btn-hover)] hover:text-[var(--accent-text)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Mark Done (Verify)
          </button>

          <button
            type="button"
            disabled={isRebalancing}
            onClick={handleRequestSwap}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-300 transition-colors hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
            {isRebalancing ? 'Finding Swap...' : 'Request Help / Swap Task'}
          </button>
        </div>

        <input
          type="text"
          value={swapNote}
          onChange={(event) => setSwapNote(event.target.value)}
          placeholder="Optional swap note (e.g., exam tomorrow — or click Request Help directly)"
          aria-label="Optional swap note"
          className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3 py-2 text-xs text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:bg-[var(--card)] focus:outline-none"
        />
      </div>
    </section>
  );
}
