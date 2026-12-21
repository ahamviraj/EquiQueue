'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalendarDays, Plus, Sparkles, Users, X } from 'lucide-react';
import { useRoom } from '@/lib/useRoom';
import VoiceOnboarding from '@/components/VoiceOnboarding';
import { Progress } from '@/components/dashboard/Charts';
import { PageTitle, SyncBadge, withLiveProgress } from '@/components/dashboard/parts';

function defaultDeadline(): string {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function ProjectsContent() {
  const { room, createProject, persist } = useRoom();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'quick' | 'voice'>('quick');
  const [title, setTitle] = useState('');
  const [brief, setBrief] = useState('');
  const [deadline, setDeadline] = useState(defaultDeadline);
  const [leaderName, setLeaderName] = useState('');
  const [createdTitle, setCreatedTitle] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setTab('quick');
      setOpen(true);
      router.replace('/dashboard/projects');
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!room) return <p className="text-sm text-[var(--muted)]">Loading…</p>;
  const projects = withLiveProgress(room.tasks, room.projectTitle);

  const handleQuickCreate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const created = createProject({
      title: title.trim() || 'Untitled Student Project',
      brief: brief.trim() || 'Group project workspace with AI workload balancing.',
      deadline: deadline || defaultDeadline(),
      leaderName: leaderName.trim() || 'Alex Rivera',
    });
    setCreatedTitle(created.projectTitle);
    setTitle('');
    setBrief('');
    setDeadline(defaultDeadline());
    setLeaderName('');
    setOpen(false);
  };

  return (
    <>
      <PageTitle
        title="Projects"
        sub="Open a project for its files, sync status and notes"
        right={
          <button
            type="button"
            onClick={() => {
              setTab('quick');
              setOpen(true);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--btn)] px-5 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Project
          </button>
        }
      />

      {createdTitle ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-sm"
        >
          <span className="font-semibold text-emerald-200">
            Created live project &ldquo;{createdTitle}&rdquo; (Room {room.roomCode}).
          </span>
          <Link
            href="/dashboard/team"
            className="inline-flex items-center rounded-full bg-emerald-400/20 px-3.5 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-400/30"
          >
            Open Team balance &rarr;
          </Link>
        </div>
      ) : null}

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

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-project-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          className="fixed inset-0 z-[90] flex items-end justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:items-center"
        >
          <div className={`relative my-auto max-h-[90dvh] w-full overflow-y-auto rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-6 shadow-2xl ${tab === 'voice' ? 'max-w-3xl' : 'max-w-2xl'}`}>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--sunken)] hover:text-[var(--fg)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <h2 id="new-project-title" className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--fg)]">
              Create a new project
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Start a live balanced room right away or use AI / Voice setup to auto-generate tasks.
            </p>

            <div role="tablist" aria-label="Project creation mode" className="mt-5 grid grid-cols-2 rounded-full bg-[var(--sunken)] p-1">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'quick'}
                onClick={() => setTab('quick')}
                className={`min-h-[40px] rounded-full text-sm font-semibold ${tab === 'quick' ? 'bg-[var(--btn)] text-white' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}
              >
                Quick Create
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'voice'}
                onClick={() => setTab('voice')}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full text-sm font-semibold ${tab === 'voice' ? 'bg-[var(--btn)] text-white' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                AI / Voice Setup
              </button>
            </div>

            {tab === 'quick' ? (
              <form onSubmit={handleQuickCreate} className="mt-5 space-y-4">
                <label className="block text-sm font-semibold text-[var(--fg)]">
                  Project Title
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Campus Sustainability App"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="block text-sm font-semibold text-[var(--fg)]">
                  Project Brief
                  <textarea
                    rows={3}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="Short summary of goals, deliverables, and constraints"
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] p-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-[var(--fg)]">
                    Deadline
                    <input
                      type="date"
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="block text-sm font-semibold text-[var(--fg)]">
                    Leader Name
                    <input
                      type="text"
                      value={leaderName}
                      onChange={(e) => setLeaderName(e.target.value)}
                      placeholder="e.g. Alex Rivera"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="min-h-[44px] rounded-full border border-[var(--border-hairline)] px-5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--fg)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-full bg-[var(--btn)] px-6 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]"
                  >
                    Create Project
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-5">
                <VoiceOnboarding
                  compact
                  onComplete={(nextRoom) => {
                    persist(nextRoom);
                    setCreatedTitle(nextRoom.projectTitle);
                    setOpen(false);
                  }}
                />
              </div>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--muted)]">Loading…</p>}>
      <ProjectsContent />
    </Suspense>
  );
}
