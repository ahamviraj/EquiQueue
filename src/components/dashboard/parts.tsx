'use client';

import { useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, FileSpreadsheet, FileText, FileCode2, Presentation, Palette, RefreshCw } from 'lucide-react';
import { PROJECTS, SYNC_META, type Project, type ProjectFile, type SyncStatus } from '@/lib/projects-data';
import type { TaskItem, TeamMember } from '@/types/workload';

export function Card({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5 ${className}`}>
      {title ? <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-base font-extrabold tracking-[-0.02em] text-[var(--fg)]">{title}</h2>{action}</div> : null}
      {children}
    </section>
  );
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="font-display text-2xl font-extrabold tracking-[-0.04em] text-[var(--fg)] sm:text-3xl">{title}</h1>{sub ? <p className="mt-1 text-sm text-[var(--muted)]">{sub}</p> : null}</div>
      {right}
    </div>
  );
}

const TASK_META: Record<TaskItem['status'], { label: string; cls: string }> = {
  todo: { label: 'To do', cls: 'bg-slate-500/20 text-[var(--status-neutral)]' },
  in_progress: { label: 'In progress', cls: 'bg-[var(--brand-lime-soft)] text-[var(--brand-lime-deep)]' },
  blocked: { label: 'Blocked', cls: 'bg-rose-500/15 text-[var(--status-rose)]' },
  pending_review: { label: 'Pending review', cls: 'bg-amber-500/15 text-[var(--status-amber)]' },
  done: { label: 'Done', cls: 'bg-emerald-500/15 text-[var(--status-emerald)]' },
};
export function StatusBadge({ status }: { status: TaskItem['status'] }) {
  const m = TASK_META[status];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${m.cls}`}>{m.label}</span>;
}
export const taskPct = (s: TaskItem['status']) => (s === 'done' ? 100 : s === 'pending_review' ? 90 : s === 'in_progress' ? 50 : s === 'blocked' ? 25 : 0);

export function Avatar({ member, size = 28 }: { member?: TeamMember; size?: number }) {
  const name = member?.name ?? '?';
  return (
    <span title={name} className="inline-flex shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ width: size, height: size, background: member?.avatarColor ?? '#6366F1' }}>
      {name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
    </span>
  );
}

/** Projects with live progress for the active room. */
export function withLiveProgress(
  tasks: TaskItem[],
  title?: string,
  meta?: { summary?: string; due?: string; members?: number }
): Project[] {
  const active = tasks.filter((t) => !t.deferred);
  const done = active.filter((t) => t.status === 'done').length;
  const pct = active.length ? Math.round((done / active.length) * 100) : 0;
  return PROJECTS.map((p) =>
    p.live
      ? {
          ...p,
          progress: pct,
          name: title?.split(/[:\u2014-]/)[0].trim() || p.name,
          summary: meta?.summary?.trim() || p.summary,
          due: meta?.due?.trim() || p.due,
          members: typeof meta?.members === 'number' ? meta.members : p.members,
        }
      : p
  );
}

const KIND_ICON = { doc: FileText, sheet: FileSpreadsheet, design: Palette, code: FileCode2, slides: Presentation } as const;

export function SyncBadge({ status }: { status: SyncStatus }) {
  const m = SYNC_META[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${m.cls}`}>
      {status === 'syncing' ? <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {m.label}
    </span>
  );
}

/** File list with simulated sync. No real files exist. */
export function FileList({ files, limit }: { files: ProjectFile[]; limit?: number }) {
  const [state, setState] = useState<Record<string, SyncStatus>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const shown = limit ? files.slice(0, limit) : files;
  const statusOf = (f: ProjectFile) => state[f.id] ?? f.status;
  const needs = shown.filter((f) => statusOf(f) !== 'synced').length;

  const syncAll = () => {
    if (busy) return;
    setBusy(true);
    setMsg('');
    setState((s) => ({ ...s, ...Object.fromEntries(shown.filter((f) => statusOf(f) !== 'synced').map((f) => [f.id, 'syncing' as const])) }));
    window.setTimeout(() => {
      setState((s) => ({ ...s, ...Object.fromEntries(shown.map((f) => [f.id, 'synced' as const])) }));
      setBusy(false);
      setMsg('All files are in sync (simulated).');
    }, 1600);
  };

  return (
    <div>
      <ul className="divide-y divide-[var(--border-hairline)]">
        {shown.map((f) => {
          const Icon = KIND_ICON[f.kind];
          return (
            <li key={f.id} className="flex items-center gap-3 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[var(--fg)]">{f.name}</p><p className="text-xs text-[var(--muted)]">{f.size} · {f.modified}</p></div>
              <SyncBadge status={statusOf(f)} />
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={syncAll} disabled={busy || needs === 0} className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--btn)] px-5 text-sm font-semibold text-white hover:bg-[var(--btn-hover)] disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />{busy ? 'Syncing…' : needs ? `Sync ${needs} file${needs > 1 ? 's' : ''}` : 'Up to date'}</button>
        <p role="status" className="flex items-center gap-1.5 text-xs font-semibold text-[var(--status-emerald)]">{msg ? <><CheckCircle2 className="h-4 w-4" aria-hidden="true" />{msg}</> : null}</p>
      </div>
    </div>
  );
}

export function KpiCard({ label, value, sub, tone = 'default', children }: { label: string; value: ReactNode; sub?: string; tone?: 'default' | 'ok' | 'warn' | 'bad'; children?: ReactNode }) {
  const toneCls = tone === 'ok' ? 'text-[var(--status-emerald)]' : tone === 'warn' ? 'text-[var(--status-amber)]' : tone === 'bad' ? 'text-[var(--status-rose)]' : 'text-[var(--fg)]';
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5">
      <p className="text-sm font-semibold text-[var(--muted)]">{label}</p>
      <p className={`mt-2 font-display text-4xl font-extrabold tabular-nums tracking-[-0.04em] ${toneCls}`}>{value}</p>
      {sub ? <p className="mt-1 text-xs text-[var(--muted)]">{sub}</p> : null}
      {children}
    </motion.div>
  );
}
