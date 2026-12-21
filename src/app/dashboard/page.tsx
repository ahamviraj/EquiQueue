'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { useRoom } from '@/lib/useRoom';
import { useUser } from '@/lib/session';
import { PROJECTS } from '@/lib/projects-data';
import { BarChart, Progress, Ring, Sparkline } from '@/components/dashboard/Charts';
import { Avatar, Card, FileList, KpiCard, PageTitle, StatusBadge, taskPct, withLiveProgress } from '@/components/dashboard/parts';

export default function OverviewPage() {
  const { room, fairness, activeMember } = useRoom();
  const user = useUser();
  const isLeader = !activeMember || activeMember.role === 'leader';

  const myTasks = useMemo(() => {
    if (!room || !activeMember) return [];
    return room.tasks.filter((t) => t.assigneeId === activeMember.id && !t.deferred);
  }, [room, activeMember]);

  const scopedTasks = useMemo(() => {
    if (!room) return [];
    return isLeader ? room.tasks : myTasks;
  }, [room, isLeader, myTasks]);

  const weekly = useMemo(() => {
    if (scopedTasks.length === 0) return [];
    const byDay = new Map<string, { a: number; b: number }>();
    [...scopedTasks].sort((x, y) => x.dueDate.localeCompare(y.dueDate)).forEach((t) => {
      const cur = byDay.get(t.dueDate) ?? { a: 0, b: 0 };
      cur.a += t.estimatedHours;
      if (t.status === 'done' || t.status === 'pending_review') cur.b += t.estimatedHours;
      byDay.set(t.dueDate, cur);
    });
    return [...byDay.entries()].map(([d, v]) => ({ label: d.slice(5).replace('-', '/'), a: Math.round(v.a * 10) / 10, b: Math.round(v.b * 10) / 10 }));
  }, [scopedTasks]);

  if (!room || !fairness) return <p className="text-sm text-[var(--muted)]">Loading…</p>;

  const activeTasks = room.tasks.filter((t) => !t.deferred);
  const done = activeTasks.filter((t) => t.status === 'done').length;
  const total = activeTasks.length;
  const donePct = total ? Math.round((done / total) * 100) : 0;
  const hours = Math.round(activeTasks.reduce((s, t) => s + t.estimatedHours, 0) * 10) / 10;
  const pendingReview = room.tasks.filter((t) => t.status === 'pending_review').length;
  const tone = fairness.fairnessScore >= 85 ? 'ok' : fairness.fairnessScore >= 70 ? 'warn' : 'bad';
  const projects = withLiveProgress(room.tasks, room.projectTitle);
  const upcoming = [...room.tasks].filter((t) => t.status !== 'done').sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);

  const myFairness = activeMember ? fairness.members.find((m) => m.memberId === activeMember.id) : undefined;
  const myAssignedHours = myFairness?.assignedHours ?? 0;
  const myPct = myFairness ? Math.round(myFairness.utilization * 100) : 0;
  const myDone = myTasks.filter((t) => t.status === 'done').length;
  const myTotal = myTasks.length;
  const myDonePct = myTotal ? Math.round((myDone / myTotal) * 100) : 0;
  const myHours = Math.round(myTasks.reduce((s, t) => s + t.estimatedHours, 0) * 10) / 10;
  const myUpcoming = [...myTasks].filter((t) => t.status !== 'done').sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const nextTask = myUpcoming[0] ?? null;
  const nextDeadline = (nextTask?.dueDate ?? room.deadline).slice(5).replace('-', '/');
  const nextDeadlineSub = nextTask ? nextTask.title : room.projectTitle.split(/[:\u2014-]/)[0].trim();
  const myLoadTone = myFairness?.isOverloaded ? 'bad' : myFairness?.isApproachingCapacity ? 'warn' : 'ok';

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const subText = isLeader
    ? `Fairness ${fairness.fairnessScore}% · ${fairness.overloadedCount} member${fairness.overloadedCount === 1 ? '' : 's'} overloaded · ${pendingReview} task${pendingReview === 1 ? '' : 's'} awaiting review`
    : `${activeMember.designation} · Personal workspace · Your load ${myPct}% (${myAssignedHours}/${activeMember.weeklyFreeHours}h)`;
  const displayedTasks = isLeader ? upcoming : myUpcoming;

  return (
    <>
      <PageTitle
        title={`${greet}, ${activeMember?.name?.split(' ')[0] ?? user?.firstName ?? 'there'} 👋`}
        sub={subText}
        right={
          <Link
            href={isLeader ? '/dashboard/team' : '/dashboard/tasks'}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--btn)] px-5 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]"
          >
            {isLeader ? 'Open team balance' : 'Open Focus Mode'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      {isLeader ? (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <KpiCard label="Tasks completed" value={`${done}/${total}`} sub={`${donePct}% of the plan`}><div className="mt-3"><Progress pct={donePct} label="Tasks completed" /></div></KpiCard>
          <KpiCard label="Planned hours" value={`${hours}h`} sub="Across all members"><div className="mt-2"><Sparkline values={weekly.map((w) => w.a)} color="#818CF8" /></div></KpiCard>
          <KpiCard label="Fairness score" value={`${fairness.fairnessScore}%`} tone={tone} sub={`Avg utilization ${Math.round(fairness.avgUtilization * 100)}%`} />
          <KpiCard label="Deadline" value={room.deadline.slice(5).replace('-', '/')} sub={room.projectTitle.split(/[:\u2014-]/)[0].trim()} />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <KpiCard label="Achieved (Your tasks)" value={`${myDone}/${myTotal}`} sub={`${myDonePct}% of your plan`}><div className="mt-3"><Progress pct={myDonePct} label="Your tasks achieved" /></div></KpiCard>
          <KpiCard label="Planned (Your hours)" value={`${myHours}h`} sub={`Across your ${myTotal} assigned task${myTotal === 1 ? '' : 's'}`}><div className="mt-2"><Sparkline values={weekly.map((w) => w.a)} color="#818CF8" /></div></KpiCard>
          <KpiCard label="Fairness score" value={`${fairness.fairnessScore}%`} tone={myLoadTone} sub={`Your utilization: ${myPct}% of ${activeMember.weeklyFreeHours}h`} />
          <KpiCard label="Your next deadline" value={nextDeadline} sub={nextDeadlineSub} />
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="Workload by due date" className="min-w-0 lg:col-span-2" action={<span className="flex items-center gap-3 text-[11px] text-[var(--muted)]"><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-[var(--accent)]" />Planned</span><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-emerald-400" />Done</span></span>}>
          <BarChart data={weekly} />
        </Card>
        {isLeader ? (
          <Card title="Team utilization" className="min-w-0">
            <div className="flex items-center gap-4">
              <Ring pct={donePct} color="#10B981" label="Project completion" />
              <p className="text-sm text-[var(--muted)]">Project completion<br /><span className="text-xs">{done} of {total} tasks verified</span></p>
            </div>
            <ul className="mt-5 space-y-3">
              {fairness.members.map((m) => {
                const pct = Math.round(m.utilization * 100);
                const color = m.isOverloaded ? '#F43F5E' : m.isApproachingCapacity ? '#F59E0B' : '#10B981';
                return (<li key={m.memberId}><div className="mb-1 flex justify-between text-xs"><span className="font-semibold text-[var(--fg)]">{m.name.split(' ')[0]}</span><span className="tabular-nums text-[var(--muted)]">{m.assignedHours}/{m.weeklyFreeHours}h · {pct}%</span></div><Progress pct={Math.min(pct, 100)} color={color} label={`${m.name} utilization`} /></li>);
              })}
            </ul>
          </Card>
        ) : (
          <Card title="Your capacity & score" className="min-w-0">
            <div className="flex items-center gap-4">
              <Ring pct={myDonePct} color="#10B981" label="Your completion" />
              <p className="text-sm text-[var(--muted)]">Your completion<br /><span className="text-xs">{myDone} of {myTotal} of your tasks verified</span></p>
            </div>
            <div className="mt-5 space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-semibold text-[var(--fg)]">{activeMember.name.split(' ')[0]}</span>
                  <span className="tabular-nums text-[var(--muted)]">{myAssignedHours}/{activeMember.weeklyFreeHours}h · {myPct}%</span>
                </div>
                <Progress
                  pct={Math.min(myPct, 100)}
                  color={myFairness?.isOverloaded ? '#F43F5E' : myFairness?.isApproachingCapacity ? '#F59E0B' : '#10B981'}
                  label={`${activeMember.name} utilization`}
                />
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-[var(--muted)]">Verified MVP score</span>
                <span className="font-mono text-sm font-bold tabular-nums text-[var(--status-emerald)]">{activeMember.score} pts</span>
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title={isLeader ? 'Task list' : 'Your assigned tasks'} className="min-w-0 lg:col-span-2" action={<Link href="/dashboard/tasks" className="text-xs font-semibold text-[var(--accent-text)] hover:underline">View all</Link>}>
          <ul className="divide-y divide-[var(--border-hairline)]">
            {displayedTasks.length === 0 ? (
              <li className="py-8 text-center text-sm text-[var(--muted)]">
                All caught up! Switch to another role or check Focus Mode.
              </li>
            ) : null}
            {displayedTasks.map((t) => (
              <li key={t.id} className="py-3">
                <div className="flex items-center gap-3">
                  <Avatar member={room.members.find((m) => m.id === t.assigneeId)} />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[var(--fg)]">{t.title}</p><p className="text-xs text-[var(--muted)]">{t.estimatedHours}h · due {t.dueDate.slice(5)}</p></div>
                  <StatusBadge status={t.status} />
                </div>
                <div className="mt-2 pl-10"><Progress pct={taskPct(t.status)} label={`${t.title} progress`} /></div>
              </li>
            ))}
          </ul>
        </Card>
        <div className="min-w-0 space-y-4">
          <Card title="Projects" action={<Link href="/dashboard/projects" className="text-xs font-semibold text-[var(--accent-text)] hover:underline">View all</Link>}>
            <ul className="space-y-4">
              {projects.map((p) => (
                <li key={p.id}><Link href={`/dashboard/projects/${p.id}`} className="block rounded-xl hover:bg-[var(--sunken)]">
                  <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 font-semibold text-[var(--fg)]"><i className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />{p.name}</span><span className="tabular-nums text-xs text-[var(--muted)]">{p.progress}%</span></div>
                  <div className="mt-2"><Progress pct={p.progress} color={p.color} label={`${p.name} progress`} /></div>
                </Link></li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title={`Project files · ${room.projectTitle}`} className="min-w-0 lg:col-span-2">
          <FileList files={(projects.find((p) => p.name.toLowerCase() === room.projectTitle.toLowerCase()) ?? projects.find((p) => p.live) ?? PROJECTS[0]).files} />
        </Card>
        <section className="min-w-0 rounded-3xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/15 to-[var(--card)] p-6">
          <GraduationCap className="h-7 w-7 text-[var(--status-emerald)]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-extrabold tracking-[-0.03em] text-[var(--fg)]">100% Free for Students</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Grade 11–12 and university teams get full AI workload balancing, Scope-Shield, and verified contribution receipts upon showing a valid Student ID.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/dashboard/team" className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--btn)] px-5 text-sm font-bold text-white hover:bg-[var(--btn-hover)]">Open team balance</Link>
            <Link href="/pricing" className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-hairline)] px-4 text-sm font-semibold text-[var(--fg)] hover:border-[var(--accent)]">Student ID policy</Link>
          </div>
        </section>
      </div>
    </>
  );
}
