'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { useRoom } from '@/lib/useRoom';
import { PROJECTS } from '@/lib/projects-data';
import { Progress, Ring } from '@/components/dashboard/Charts';
import { Card, FileList, PageTitle, StatusBadge, withLiveProgress } from '@/components/dashboard/parts';

function Notes({ id, initial }: { id: string; initial: string }) {
  const key = `equiqueue-notes-${id}`;
  const [text, setText] = useState(initial);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const loaded = useRef(false);

  useEffect(() => {
    try { const v = window.localStorage.getItem(key); if (v !== null) setText(v); } catch { /* ignore */ }
    loaded.current = true;
  }, [key]);

  const change = (v: string) => {
    setText(v);
    setState('saving');
    window.clearTimeout((change as unknown as { t?: number }).t);
    (change as unknown as { t?: number }).t = window.setTimeout(() => {
      try { window.localStorage.setItem(key, v); setState('saved'); } catch { setState('error'); }
    }, 500);
  };

  return (
    <div>
      <label htmlFor={`notes-${id}`} className="sr-only">Project notes</label>
      <textarea id={`notes-${id}`} value={text} onChange={(e) => change(e.target.value)} rows={12} placeholder="Write notes for this project…" className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken)] p-4 text-base leading-relaxed text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none" />
      <p role="status" className="mt-2 flex min-h-[1.25rem] items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
        {state === 'saving' ? <><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />Saving…</> : null}
        {state === 'saved' ? <span className="flex items-center gap-1.5 text-emerald-300"><Check className="h-3.5 w-3.5" aria-hidden="true" />Saved on this device</span> : null}
        {state === 'error' ? <span className="text-[#FDA4AF]">Could not save: browser storage is blocked.</span> : null}
      </p>
    </div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { room } = useRoom();
  const [tab, setTab] = useState<'files' | 'notes' | 'tasks'>('files');
  if (!room) return <p className="text-sm text-[var(--muted)]">Loading…</p>;
  const project =
    withLiveProgress(room.tasks, room.projectTitle, {
      summary: room.projectBrief,
      due: room.deadline,
      members: room.members.length,
    }).find((p) => p.id === id) ?? null;
  if (!project) return (<><Link href="/dashboard/projects" className="text-sm font-semibold text-[var(--accent-text)]">&larr; Projects</Link><p className="mt-4 text-[var(--fg)]">Project not found.</p></>);
  const raw = PROJECTS.find((p) => p.id === id)!;
  const tabs = [{ k: 'files', l: 'Files' }, { k: 'notes', l: 'Notes' }, ...(project.live ? [{ k: 'tasks', l: 'Tasks' }] : [])] as { k: 'files' | 'notes' | 'tasks'; l: string }[];

  return (
    <>
      <Link href="/dashboard/projects" className="mb-3 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--fg)]"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Projects</Link>
      <PageTitle title={project.name} sub={project.summary} right={<Ring pct={project.progress} size={72} stroke={8} color={project.color} label={`${project.name} progress`} />} />
      <div role="tablist" aria-label="Project sections" className="mb-5 inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--card)] p-1">
        {tabs.map((t) => (<button key={t.k} role="tab" type="button" aria-selected={tab === t.k} onClick={() => setTab(t.k)} className={`min-h-[44px] rounded-full px-5 text-sm font-semibold ${tab === t.k ? 'bg-[var(--btn)] text-white' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}>{t.l}</button>))}
      </div>
      {tab === 'files' ? <Card title="Project files"><FileList files={project.files} /></Card> : null}
      {tab === 'notes' ? <Card title={`Notes · ${project.name}`}><Notes id={project.id} initial={raw.defaultNotes} /></Card> : null}
      {tab === 'tasks' ? (
        <Card title="Project tasks"><ul className="divide-y divide-[var(--border-hairline)]">{room.tasks.map((t) => (<li key={t.id} className="flex items-center gap-3 py-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[var(--fg)]">{t.title}</p><div className="mt-2 max-w-xs"><Progress pct={t.status === 'done' ? 100 : t.status === 'pending_review' ? 90 : t.status === 'in_progress' ? 50 : 0} label={t.title} /></div></div><StatusBadge status={t.status} /></li>))}</ul></Card>
      ) : null}
    </>
  );
}
