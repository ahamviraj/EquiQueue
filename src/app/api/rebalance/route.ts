import { NextResponse } from 'next/server';
import {
  applyRebalanceProposal,
  calculateFairnessSummary,
  generateRebalanceProposal,
} from '@/lib/fairness';
import { generateGeminiJson } from '@/lib/gemini';
import type {
  RebalanceMove,
  RebalanceProposal,
  TaskItem,
  TaskStatus,
  TeamMember,
} from '@/types/workload';

const VALID_STATUSES = new Set<TaskStatus>([
  'todo',
  'in_progress',
  'pending_review',
  'done',
  'blocked',
]);

function isTaskMovable(task: TaskItem): boolean {
  return task.status !== 'done' && task.status !== 'pending_review' && !task.locked;
}

function validateGeminiProposal(
  raw: unknown,
  members: TeamMember[],
  tasks: TaskItem[],
  blockedTaskId?: string,
  reason?: string
): RebalanceProposal | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.moves) || obj.moves.length === 0) {
    return null;
  }

  const memberById = new Map(members.map((m) => [m.id, m]));
  const taskById = new Map(tasks.map((t) => [t.id, t]));
  const seenTaskIds = new Set<string>();
  const validatedMoves: RebalanceMove[] = [];

  for (const item of obj.moves) {
    if (!item || typeof item !== 'object') {
      return null;
    }
    const m = item as Record<string, unknown>;
    if (typeof m.taskId !== 'string' || typeof m.toId !== 'string') {
      return null;
    }
    if (seenTaskIds.has(m.taskId)) {
      return null;
    }
    const task = taskById.get(m.taskId);
    if (!task || !isTaskMovable(task)) {
      return null;
    }
    const toMember = memberById.get(m.toId);
    const fromMember = memberById.get(task.assigneeId);
    if (!toMember || !fromMember || toMember.id === fromMember.id) {
      return null;
    }

    seenTaskIds.add(task.id);
    validatedMoves.push({
      taskId: task.id,
      taskTitle: task.title,
      estimatedHours: task.estimatedHours,
      fromId: fromMember.id,
      fromName: fromMember.name,
      toId: toMember.id,
      toName: toMember.name,
    });
  }

  if (validatedMoves.length === 0) {
    return null;
  }

  const resolvesBlocked = blockedTaskId
    ? validatedMoves.some((move) => move.taskId === blockedTaskId)
    : false;

  if (blockedTaskId && !resolvesBlocked) {
    return null;
  }

  const fairnessBefore = calculateFairnessSummary(members, tasks).fairnessScore;
  const candidateProposal: RebalanceProposal = {
    id: `prop-${Date.now()}`,
    reason:
      reason ??
      (typeof obj.reason === 'string' && obj.reason.trim().length > 0
        ? obj.reason.trim()
        : 'AI-proposed workload rebalance to improve team fairness.'),
    moves: validatedMoves,
    fairnessBefore,
    fairnessAfter: fairnessBefore,
    createdAt: new Date().toISOString(),
  };

  const nextTasks = applyRebalanceProposal(tasks, candidateProposal);
  const fairnessAfter = calculateFairnessSummary(members, nextTasks).fairnessScore;

  if (!resolvesBlocked && fairnessAfter <= fairnessBefore) {
    return null;
  }

  return {
    ...candidateProposal,
    fairnessBefore,
    fairnessAfter,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const payload = body as Record<string, unknown> | null;
  if (
    !payload ||
    !Array.isArray(payload.members) ||
    !Array.isArray(payload.tasks)
  ) {
    return NextResponse.json(
      { ok: false, error: 'Both members and tasks arrays are required.' },
      { status: 400 }
    );
  }

  const members: TeamMember[] = [];
  for (const rawMember of payload.members) {
    if (!rawMember || typeof rawMember !== 'object') {
      continue;
    }
    const m = rawMember as Record<string, unknown>;
    const id = typeof m.id === 'string' ? m.id.trim() : '';
    const name = typeof m.name === 'string' ? m.name.trim() : '';
    if (!id || !name) {
      continue;
    }
    const rawHours =
      typeof m.weeklyFreeHours === 'number'
        ? m.weeklyFreeHours
        : typeof m.weeklyFreeHours === 'string' && m.weeklyFreeHours.trim() !== ''
          ? Number(m.weeklyFreeHours)
          : Number.NaN;
    members.push({
      ...(m as unknown as TeamMember),
      id,
      name,
      role: m.role === 'leader' ? 'leader' : 'member',
      designation:
        typeof m.designation === 'string' && m.designation.trim().length > 0
          ? m.designation.trim()
          : 'General',
      weeklyFreeHours: Number.isFinite(rawHours) && rawHours >= 0 ? rawHours : 0,
      busyDays: Array.isArray(m.busyDays)
        ? m.busyDays.filter((d): d is string => typeof d === 'string')
        : [],
      score: typeof m.score === 'number' && Number.isFinite(m.score) ? m.score : 0,
    });
  }

  if (members.length === 0) {
    return NextResponse.json(
      { ok: false, error: 'At least one valid team member is required.' },
      { status: 400 }
    );
  }

  const tasks: TaskItem[] = [];
  for (const rawTask of payload.tasks) {
    if (!rawTask || typeof rawTask !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Tasks array contains invalid task items.' },
        { status: 400 }
      );
    }
    const t = rawTask as Record<string, unknown>;
    const id = typeof t.id === 'string' ? t.id.trim() : '';
    const title = typeof t.title === 'string' ? t.title.trim() : '';
    const assigneeId = typeof t.assigneeId === 'string' ? t.assigneeId.trim() : '';
    if (!id || !title || !assigneeId) {
      return NextResponse.json(
        { ok: false, error: 'Each task must include valid id, title, and assigneeId.' },
        { status: 400 }
      );
    }
    const rawHours =
      typeof t.estimatedHours === 'number'
        ? t.estimatedHours
        : typeof t.estimatedHours === 'string' && t.estimatedHours.trim() !== ''
          ? Number(t.estimatedHours)
          : Number.NaN;
    const estimatedHours = Number.isFinite(rawHours) ? Math.max(0, rawHours) : 0;
    const status: TaskStatus =
      typeof t.status === 'string' && VALID_STATUSES.has(t.status as TaskStatus)
        ? (t.status as TaskStatus)
        : 'todo';
    tasks.push({
      ...(t as unknown as TaskItem),
      id,
      title,
      assigneeId,
      estimatedHours,
      status,
    });
  }
  const blockedTaskId =
    typeof payload.blockedTaskId === 'string' && payload.blockedTaskId.trim().length > 0
      ? payload.blockedTaskId.trim()
      : undefined;
  const reason =
    typeof payload.reason === 'string' && payload.reason.trim().length > 0
      ? payload.reason.trim()
      : undefined;

  if (members.length < 2 || tasks.length === 0) {
    return NextResponse.json({
      ok: true,
      source: 'fallback' as const,
      proposal: null,
    });
  }

  const currentSummary = calculateFairnessSummary(members, tasks);
  const movableTasks = tasks.filter(isTaskMovable).map((t) => ({
    id: t.id,
    title: t.title,
    estimatedHours: t.estimatedHours,
    requiredSkill: t.requiredSkill,
    assigneeId: t.assigneeId,
    status: t.status,
  }));

  if (movableTasks.length === 0) {
    return NextResponse.json({
      ok: true,
      source: 'fallback' as const,
      proposal: null,
    });
  }

  const prompt = [
    'You are the EquiQueue Workload Rebalancer.',
    `Current Team Fairness Summary: ${JSON.stringify(currentSummary)}`,
    `Movable Tasks (ONLY move from this list): ${JSON.stringify(movableTasks)}`,
    blockedTaskId ? `Priority: Reassign blocked task "${blockedTaskId}" to a less-loaded member.` : '',
    reason ? `Context: ${reason}` : '',
    'Propose the minimal set of task reassignments to improve team fairness and relieve overloaded members.',
    'Return ONLY valid JSON:',
    '{',
    '  "reason": "1 concise sentence explaining why this improves fairness",',
    '  "moves": [',
    '    { "taskId": "<movable task id>", "toId": "<different member id>" }',
    '  ]',
    '}',
  ]
    .filter(Boolean)
    .join('\n');

  const geminiRaw = await generateGeminiJson<unknown>(prompt);
  const geminiProposal = validateGeminiProposal(
    geminiRaw,
    members,
    tasks,
    blockedTaskId,
    reason
  );

  if (geminiProposal) {
    return NextResponse.json({
      ok: true,
      source: 'gemini' as const,
      proposal: geminiProposal,
    });
  }

  const fallbackProposal = generateRebalanceProposal(
    members,
    tasks,
    blockedTaskId,
    reason
  );

  return NextResponse.json({
    ok: true,
    source: 'fallback' as const,
    proposal: fallbackProposal,
  });
}
