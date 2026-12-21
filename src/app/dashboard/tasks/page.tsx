'use client';

import { useState } from 'react';
import { useRoom } from '@/lib/useRoom';
import FocusTaskCard from '@/components/FocusTaskCard';
import RoleSwitcher from '@/components/RoleSwitcher';
import { Progress } from '@/components/dashboard/Charts';
import { Avatar, Card, PageTitle, StatusBadge, taskPct } from '@/components/dashboard/parts';
import type { TaskItem } from '@/types/workload';

const FILTERS: { id: 'all' | TaskItem['status']; label: string }[] = [
  { id: 'all', label: 'All' }, { id: 'todo', label: 'To do' }, { id: 'in_progress', label: 'In progress' }, { id: 'blocked', label: 'Blocked' }, { id: 'pending_review', label: 'In review' }, { id: 'done', label: 'Done' },
];

export default function TasksPage() {
  const { room, activeMember, setActiveMemberId, isRebalancing, markDone, requestSwap } = useRoom();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  if (!room || !activeMember) return <p className="text-sm text-[var(--muted)]">Loading…</p>;
  const tasks = room.tasks.filter((t) => filter === 'all' || t.status === filter).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const done = room.tasks.filter((t) => t.status === 'done').length;
  const pct = room.tasks.length ? Math.round((done / room.tasks.length) * 100) : 0;

  return (
    <>
      <PageTitle title="Tasks" sub={`${done} of ${room.tasks.length} tasks done · ${pct}% complete`} />
      <div className="mb-5"><RoleSwitcher members={room.members} activeMemberId={activeMember.id} onSelectMember={setActiveMemberId} /></div>
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-5">
          <FocusTaskCard member={activeMember} tasks={room.tasks} isRebalancing={isRebalancing} onMarkDone={markDone} onRequestSwap={requestSwap} />
        </div>
        <Card title="All tasks">
          <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Filter tasks">
            {FILTERS.map((f) => (<button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={`min-h-[40px] shrink-0 rounded-full px-4 text-xs font-semibold ${filter === f.id ? 'bg-[var(--btn)] text-white' : 'border border-[var(--border-hairline)] text-[var(--muted)] hover:text-[var(--fg)]'}`}>{f.label}</button>))}
          </div>
          <ul className="divide-y divide-[var(--border-hairline)]">
            {tasks.length === 0 ? <li className="py-8 text-center text-sm text-[var(--muted)]">No tasks in this view.</li> : null}
            {tasks.map((t) => (
              <li key={t.id} className="py-3">
                <div className="flex items-start gap-3">
                  <Avatar member={room.members.find((m) => m.id === t.assigneeId)} />
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-[var(--fg)]">{t.title}</p><p className="text-xs text-[var(--muted)]">{t.estimatedHours}h · {t.complexity} · due {t.dueDate.slice(5)}</p></div>
                  <StatusBadge status={t.status} />
                </div>
                <div className="mt-2 pl-10"><Progress pct={taskPct(t.status)} label={`${t.title} progress`} /></div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
