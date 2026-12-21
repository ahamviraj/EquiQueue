'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Printer,
  Receipt,
  ShieldAlert,
  UserX,
  X,
} from 'lucide-react';
import type { TeamMember } from '@/types/workload';

export interface ScopeShieldTrimItem {
  id: string;
  title: string;
  estimatedHours: number;
  complexity?: string;
  assigneeName?: string;
}

export interface ScopeShieldData {
  isOverScope: boolean;
  totalAssignedHours: number;
  totalFreeHours: number;
  deficitHours: number;
  suggestedTrims: ScopeShieldTrimItem[];
}

export interface ContributionReceiptRow {
  memberId?: string;
  name: string;
  designation: string;
  verifiedHours: number;
  tasksDone: number;
  tasksPending: number;
  score: number;
}

export interface TeamToolkitBarProps {
  members: TeamMember[];
  activeMember: TeamMember;
  /** IDs of members currently checked in. */
  checkedInIds?: string[];
  /** Optional explicit override for active member check-in state. */
  isCheckedIn?: boolean;
  onToggleCheckIn: (memberId: string) => void;
  onSimulateUnavailable: (memberId: string) => void;
  isSimulating?: boolean;
  scopeShield?: ScopeShieldData | null;
  onDeferTask?: (taskId: string) => void;
  receiptRows: ContributionReceiptRow[];
  fairnessScore: number;
  projectTitle?: string;
}

function getFairnessBadgeClasses(score: number): string {
  if (score >= 80) {
    return 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300';
  }
  if (score >= 60) {
    return 'border-amber-500/30 bg-amber-500/15 text-amber-300';
  }
  return 'border-rose-500/30 bg-rose-500/15 text-rose-300';
}

function formatReceiptText(
  rows: ContributionReceiptRow[],
  fairnessScore: number,
  projectTitle?: string
): string {
  const header = projectTitle
    ? `EquiQueue Contribution Receipt — ${projectTitle}`
    : 'EquiQueue Contribution Receipt';
  const lines = [
    header,
    `Team Fairness Score: ${Math.round(fairnessScore)}%`,
    '----------------------------------------',
    ...rows.map(
      (r) =>
        `${r.name} (${r.designation}) | Verified: ${r.verifiedHours}h | Done: ${r.tasksDone} | Pending: ${r.tasksPending} | MVP Score: ${r.score} pts`
    ),
  ];
  return lines.join('\n');
}

export default function TeamToolkitBar({
  members,
  activeMember,
  checkedInIds,
  isCheckedIn: isCheckedInProp,
  onToggleCheckIn,
  onSimulateUnavailable,
  isSimulating = false,
  scopeShield,
  onDeferTask,
  receiptRows,
  fairnessScore,
  projectTitle,
}: TeamToolkitBarProps) {
  const defaultSimTarget =
    members.find((m) => m.id !== activeMember.id)?.id ??
    members.find((m) => m.role !== 'leader')?.id ??
    members[0]?.id ??
    '';

  const [selectedSimId, setSelectedSimId] = useState<string>(defaultSimTarget);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const modalTitleId = useId();
  const simSelectId = useId();
  const receiptTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!members.some((m) => m.id === selectedSimId)) {
      setSelectedSimId(defaultSimTarget);
    }
  }, [members, selectedSimId, defaultSimTarget]);

  useEffect(() => {
    if (!isReceiptOpen) return;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsReceiptOpen(false);
        receiptTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isReceiptOpen]);

  const isCheckedIn =
    isCheckedInProp ??
    (checkedInIds ? checkedInIds.includes(activeMember.id) : false);

  const handleCloseModal = () => {
    setIsReceiptOpen(false);
    receiptTriggerRef.current?.focus();
  };

  const handleCopySummary = async () => {
    const summary = formatReceiptText(receiptRows, fairnessScore, projectTitle);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = summary;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const totalVerifiedHours = receiptRows.reduce(
    (sum, r) => sum + r.verifiedHours,
    0
  );
  const totalTasksDone = receiptRows.reduce((sum, r) => sum + r.tasksDone, 0);

  return (
    <section
      aria-label="Team toolkit controls"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--card)] p-2.5 shadow-sm">
        {/* 1. Check-In / Check-Out Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleCheckIn(activeMember.id)}
            aria-pressed={isCheckedIn}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 py-2 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:text-sm"
          >
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                isCheckedIn
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                  : 'bg-slate-400'
              }`}
            />
            <span>{activeMember.name.split(' ')[0]}:</span>
            <span
              className={
                isCheckedIn ? 'text-emerald-400' : 'text-[var(--muted)]'
              }
            >
              {isCheckedIn ? 'Checked In' : 'Checked Out'}
            </span>
          </button>
        </div>

        {/* 2. What-If Member Unavailable Simulator + 4. Contribution Receipt */}
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="flex w-full flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] p-1 sm:w-auto">
            <label htmlFor={simSelectId} className="sr-only">
              Select member to simulate absence
            </label>
            <select
              id={simSelectId}
              value={selectedSimId}
              onChange={(e) => setSelectedSimId(e.target.value)}
              disabled={members.length === 0 || isSimulating}
              className="min-h-[38px] min-w-0 flex-1 rounded-lg bg-transparent px-2.5 text-xs font-medium text-[var(--fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:flex-initial sm:text-sm"
            >
              {members.map((m) => (
                <option
                  key={m.id}
                  value={m.id}
                  className="bg-[var(--card)] text-[var(--fg)]"
                >
                  {m.name} ({m.designation})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => selectedSimId && onSimulateUnavailable(selectedSimId)}
              disabled={!selectedSimId || isSimulating}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--btn)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--btn-hover)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:text-sm"
            >
              <UserX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{isSimulating ? 'Simulating…' : 'Simulate Absence'}</span>
            </button>
          </div>

          <button
            ref={receiptTriggerRef}
            type="button"
            onClick={() => setIsReceiptOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 py-2 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent)]/50 hover:bg-[var(--card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:text-sm"
          >
            <Receipt className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
            <span>Contribution Receipt</span>
          </button>
        </div>
      </div>

      {/* 3. Scope-Shield Banner */}
      {scopeShield?.isOverScope && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-500/12 via-rose-500/10 to-rose-500/12 p-4 text-[var(--fg)] shadow-sm"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold tracking-tight text-amber-200">
                    Scope-Shield Guardrail: Over Team Capacity
                  </h3>
                  <span className="inline-flex items-center rounded-full border border-rose-500/40 bg-rose-500/20 px-2.5 py-0.5 text-xs font-semibold text-rose-200 tabular-nums">
                    +{scopeShield.deficitHours}h deficit
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)] tabular-nums sm:text-sm">
                  Assigned{' '}
                  <span className="font-semibold text-[var(--fg)]">
                    {scopeShield.totalAssignedHours}h
                  </span>{' '}
                  exceeds team weekly capacity of{' '}
                  <span className="font-semibold text-[var(--fg)]">
                    {scopeShield.totalFreeHours}h
                  </span>
                  . Consider deferring low-complexity tasks below:
                </p>
              </div>
            </div>
          </div>

          {scopeShield.suggestedTrims.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Suggested low-complexity tasks to trim">
              {scopeShield.suggestedTrims.map((task) => (
                <li
                  key={task.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-500/25 bg-[var(--card)]/90 px-3 py-1.5 text-xs text-[var(--fg)]"
                >
                  <span className="font-medium">{task.title}</span>
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-300 tabular-nums">
                    {task.estimatedHours}h · low
                  </span>
                  {onDeferTask && (
                    <button
                      type="button"
                      onClick={() => onDeferTask(task.id)}
                      className="rounded-md border border-amber-500/40 bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-amber-500/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      Defer
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* 4. Neutral Contribution Receipt Modal */}
      {isReceiptOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={modalTitleId}
            className="w-full max-w-2xl rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-6 text-[var(--fg)] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                  Verified Audit Summary
                </p>
                <h2
                  id={modalTitleId}
                  className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--fg)]"
                >
                  {projectTitle
                    ? `${projectTitle} — Contribution Receipt`
                    : 'Neutral Contribution Receipt'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold tabular-nums ${getFairnessBadgeClasses(
                    fairnessScore
                  )}`}
                >
                  Fairness {Math.round(fairnessScore)}%
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={handleCloseModal}
                  aria-label="Close contribution receipt"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] text-[var(--muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken)]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3 text-right">Verified Hrs</th>
                    <th className="px-4 py-3 text-right">Done</th>
                    <th className="px-4 py-3 text-right">Pending</th>
                    <th className="px-4 py-3 text-right">MVP Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {receiptRows.map((row) => (
                    <tr
                      key={row.memberId ?? `${row.name}-${row.designation}`}
                      className="transition-colors hover:bg-[var(--card)]/60"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--fg)]">
                          {row.name}
                        </div>
                        <div className="text-xs text-[var(--muted)]">
                          {row.designation}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-400 tabular-nums">
                        {row.verifiedHours}h
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[var(--fg)] tabular-nums">
                        {row.tasksDone}
                      </td>
                      <td className="px-4 py-3 text-right text-[var(--muted)] tabular-nums">
                        {row.tasksPending}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[var(--accent-text)] tabular-nums">
                        {row.score} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-[var(--border-hairline)] bg-[var(--card)]/50 text-xs font-semibold text-[var(--muted)]">
                    <td className="px-4 py-2.5">Team Total</td>
                    <td className="px-4 py-2.5 text-right font-mono text-[var(--fg)] tabular-nums">
                      {totalVerifiedHours}h
                    </td>
                    <td className="px-4 py-2.5 text-right text-[var(--fg)] tabular-nums">
                      {totalTasksDone}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums">—</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">—</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 print:hidden">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-4 py-2 text-sm font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Summary</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--btn)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--btn-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
