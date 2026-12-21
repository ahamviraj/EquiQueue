'use client';

import Link from 'next/link';
import { CalendarDays, Users } from 'lucide-react';
import { useRoom } from '@/lib/useRoom';
import { Progress } from '@/components/dashboard/Charts';
import { PageTitle, SyncBadge, withLiveProgress } from '@/components/dashboard/parts';

export default function ProjectsPage() {
  const { room } = useRoom();
  if (!room) return <p className="text-sm text-[var(--muted)]">Loading…</p>;
  const projects = withLiveProgress(room.tasks, room.projectTitle);
  return (
    <>
      <PageTitle title="Projects" sub="Open a project for its files, sync status and notes" />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => {
          const bad = p.files.filter((f) => f.status !== 'synced').length;
          return (
            <li key={p.id}>
              <Link href={`/dashboard/projects/${p.id}`} className="block h-full rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5 hover:border-[var(--accent)]">
                <div className="flex items-center justify-between"><i className="h-3 w-3 rounded-full" style={{ background: p.color }} aria-hidden="true" />{p.live ? <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">Live room</span> : null}</div>
                <h2 className="mt-3 font-display text-xl font-extrabold tracking-[-0.03em] text-[var(--fg)]">{p.name}</h2>
                <p className="mt-1 text-sm text-[var(--muted)]">{p.summary}</p>
                <div className="mt-4"><div className="mb-1 flex justify-between text-xs text-[var(--muted)]"><span>Progress</span><span className="tabular-nums">{p.progress}%</span></div><Progress pct={p.progress} color={p.color} label={`${p.name} progress`} /></div>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
                  <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />{p.due}</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden="true" />{p.members}</span>
                  {bad ? <SyncBadge status="pending" /> : <SyncBadge status="synced" />}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
