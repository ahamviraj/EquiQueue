import { NextResponse } from 'next/server';
import {
  calculateFairnessSummary,
  calculateMemberUtilization,
} from '@/lib/fairness';
import { generateGeminiJson } from '@/lib/gemini';
import type { Complexity, TaskItem, TaskStatus, TeamMember } from '@/types/workload';

const VALID_COMPLEXITIES = new Set<Complexity>(['low', 'medium', 'high']);
const VALID_STATUSES = new Set<TaskStatus>([
  'todo',
  'in_progress',
  'blocked',
  'pending_review',
  'done',
]);

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isValidIsoDate(iso: string): boolean {
  const date = new Date(`${iso}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && toIsoDate(date) === iso;
}

function addDaysIso(baseIso: string, days: number): string {
  const base = isValidIsoDate(baseIso) ? baseIso : toIsoDate(new Date());
  const date = new Date(`${base}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}

function normalizeDateRange(
  beginRaw?: string,
  deadlineRaw?: string
): { beginDate: string; deadline: string } {
  const today = toIsoDate(new Date());
  const beginMatch = typeof beginRaw === 'string' ? beginRaw.match(/^(\d{4}-\d{2}-\d{2})/) : null;
  const beginDate = beginMatch && isValidIsoDate(beginMatch[1]) ? beginMatch[1] : today;

  const deadlineMatch =
    typeof deadlineRaw === 'string' ? deadlineRaw.match(/^(\d{4}-\d{2}-\d{2})/) : null;
  let deadline =
    deadlineMatch && isValidIsoDate(deadlineMatch[1])
      ? deadlineMatch[1]
      : addDaysIso(beginDate, 7);
  if (deadline < beginDate) {
    deadline = addDaysIso(beginDate, 7);
  }
  return { beginDate, deadline };
}

function clampDateToRange(dateStr: unknown, beginDate: string, deadline: string): string {
  if (typeof dateStr !== 'string') {
    return deadline;
  }
  const match = dateStr.trim().match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match || !isValidIsoDate(match[1])) {
    return deadline;
  }
  const value = match[1];
  if (value < beginDate) return beginDate;
  if (value > deadline) return deadline;
  return value;
}

function interpolateDate(beginDate: string, deadline: string, ratio: number): string {
  const safeBegin = isValidIsoDate(beginDate) ? beginDate : toIsoDate(new Date());
  const safeDeadline = isValidIsoDate(deadline) ? deadline : addDaysIso(safeBegin, 7);
  const startMs = new Date(`${safeBegin}T00:00:00.000Z`).getTime();
  const endMs = new Date(`${safeDeadline}T00:00:00.000Z`).getTime();
  const clampedRatio = Math.min(1, Math.max(0, ratio));
  const target = new Date(startMs + (endMs - startMs) * clampedRatio);
  return toIsoDate(target);
}

function validateGeminiTasks(
  raw: unknown,
  members: TeamMember[],
  beginDate: string,
  deadline: string
): TaskItem[] | null {
  const rawList = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as Record<string, unknown>).tasks)
      ? ((raw as Record<string, unknown>).tasks as unknown[])
      : null;

  if (!rawList || rawList.length < 4) {
    return null;
  }

  const memberIds = new Set(members.map((m) => m.id));
  const validated: TaskItem[] = [];

  for (let i = 0; i < rawList.length; i += 1) {
    const item = rawList[i];
    if (!item || typeof item !== 'object') {
      return null;
    }
    const t = item as Record<string, unknown>;
    if (typeof t.title !== 'string' || t.title.trim().length === 0) {
      return null;
    }
    if (typeof t.assigneeId !== 'string' || !memberIds.has(t.assigneeId)) {
      return null;
    }
    const estimatedHours = Number(t.estimatedHours);
    if (!Number.isFinite(estimatedHours) || estimatedHours <= 0) {
      return null;
    }
    const complexity = t.complexity as Complexity;
    if (!VALID_COMPLEXITIES.has(complexity)) {
      return null;
    }
    const status = (typeof t.status === 'string' ? t.status : 'todo') as TaskStatus;
    if (!VALID_STATUSES.has(status)) {
      return null;
    }

    const rawPoints = Number(t.points);
    const points =
      Number.isFinite(rawPoints) && rawPoints >= 5
        ? Math.min(30, Math.max(10, Math.round(rawPoints)))
        : complexity === 'high'
          ? 25
          : complexity === 'medium'
            ? 15
            : 10;

    validated.push({
      id:
        typeof t.id === 'string' && t.id.trim().length > 0
          ? t.id.trim()
          : `t-${i + 1}`,
      title: t.title.trim(),
      description:
        typeof t.description === 'string' && t.description.trim().length > 0
          ? t.description.trim()
          : `Complete ${t.title.trim()} for the team milestone.`,
      estimatedHours: Math.round(Math.min(6, Math.max(1, estimatedHours)) * 10) / 10,
      complexity,
      requiredSkill:
        typeof t.requiredSkill === 'string' && t.requiredSkill.trim().length > 0
          ? t.requiredSkill.trim()
          : undefined,
      dueDate: clampDateToRange(t.dueDate, beginDate, deadline),
      assigneeId: t.assigneeId,
      status: 'todo',
      points,
    });
  }

  return validated.length > 0 ? validated : null;
}

interface TaskTemplate {
  title: string;
  description: string;
  estimatedHours: number;
  complexity: Complexity;
  requiredSkill: string;
  points: number;
  timelineRatio: number;
}

function buildFallbackTasks(
  projectTitle: string,
  projectBrief: string,
  beginDate: string,
  deadline: string,
  members: TeamMember[]
): TaskItem[] {
  const safeTitle = projectTitle.trim() || 'Team Project';
  const briefSnippet = projectBrief.trim().slice(0, 80);

  const templates: TaskTemplate[] = [
    {
      title: `${safeTitle}: Scope & Architecture Spec`,
      description: `Define core user flows, data contracts, and milestone criteria${briefSnippet ? ` for ${briefSnippet}` : ''}.`,
      estimatedHours: 2,
      complexity: 'low',
      requiredSkill: 'Product',
      points: 10,
      timelineRatio: 0.2,
    },
    {
      title: 'Core UI Layout & Navigation',
      description: 'Build responsive primary screens, navigation shell, and accessible form controls.',
      estimatedHours: 3,
      complexity: 'medium',
      requiredSkill: 'Frontend',
      points: 15,
      timelineRatio: 0.4,
    },
    {
      title: 'API Endpoints & State Persistence',
      description: 'Implement backend handlers, validation, and reliable state synchronization.',
      estimatedHours: 3.5,
      complexity: 'high',
      requiredSkill: 'Backend',
      points: 25,
      timelineRatio: 0.5,
    },
    {
      title: 'Interactive Feature Polish & Edge States',
      description: 'Add loading states, inline error handling, and empty-state guidance.',
      estimatedHours: 2.5,
      complexity: 'medium',
      requiredSkill: 'UI',
      points: 15,
      timelineRatio: 0.65,
    },
    {
      title: 'Synthetic Data & Integration Testing',
      description: 'Create realistic test fixtures and verify end-to-end user journeys.',
      estimatedHours: 2.5,
      complexity: 'medium',
      requiredSkill: 'QA',
      points: 15,
      timelineRatio: 0.8,
    },
    {
      title: 'Deployment & Environment Check',
      description: 'Configure production hosting, verify environment variables, and smoke-test live URL.',
      estimatedHours: 2,
      complexity: 'medium',
      requiredSkill: 'Hosting',
      points: 15,
      timelineRatio: 0.9,
    },
    {
      title: 'Demo Pitch Deck & Final Review',
      description: 'Prepare live walkthrough script, rubric checklist, and final submission notes.',
      estimatedHours: 2,
      complexity: 'low',
      requiredSkill: 'Pitch',
      points: 10,
      timelineRatio: 1.0,
    },
  ];

  const assignedTasks: TaskItem[] = [];

  for (let i = 0; i < templates.length; i += 1) {
    const tpl = templates[i];
    const ranked = members
      .map((member) => {
        const currentUtil = calculateMemberUtilization(member, assignedTasks).utilization;
        const skillMatch = member.designation
          .toLowerCase()
          .includes(tpl.requiredSkill.toLowerCase());
        const projectedUtil =
          member.weeklyFreeHours > 0
            ? (calculateMemberUtilization(member, assignedTasks).assignedHours +
                tpl.estimatedHours) /
              member.weeklyFreeHours
            : currentUtil + tpl.estimatedHours;
        return { member, projectedUtil, skillMatch };
      })
      .sort((a, b) => {
        const diff = a.projectedUtil - b.projectedUtil;
        if (Math.abs(diff) <= 0.12 && a.skillMatch !== b.skillMatch) {
          return a.skillMatch ? -1 : 1;
        }
        if (diff !== 0) return diff;
        return b.member.weeklyFreeHours - a.member.weeklyFreeHours;
      });

    const chosen = ranked[0]?.member ?? members[0];
    assignedTasks.push({
      id: `t-${i + 1}`,
      title: tpl.title,
      description: tpl.description,
      estimatedHours: tpl.estimatedHours,
      complexity: tpl.complexity,
      requiredSkill: tpl.requiredSkill,
      dueDate: interpolateDate(beginDate, deadline, tpl.timelineRatio),
      assigneeId: chosen.id,
      status: 'todo',
      points: tpl.points,
    });
  }

  return assignedTasks;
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
  const membersRaw = payload?.members;
  if (!Array.isArray(membersRaw) || membersRaw.length === 0) {
    return NextResponse.json(
      { ok: false, error: 'At least one team member is required to decompose a plan.' },
      { status: 400 }
    );
  }

  const members: TeamMember[] = [];
  for (const rawMember of membersRaw) {
    if (!rawMember || typeof rawMember !== 'object') {
      continue;
    }
    const m = rawMember as Record<string, unknown>;
    const id = typeof m.id === 'string' ? m.id.trim() : '';
    const name = typeof m.name === 'string' ? m.name.trim() : '';
    if (!id || !name) {
      continue;
    }
    const designation =
      typeof m.designation === 'string' && m.designation.trim().length > 0
        ? m.designation.trim()
        : 'General';
    const rawHours =
      typeof m.weeklyFreeHours === 'number'
        ? m.weeklyFreeHours
        : typeof m.weeklyFreeHours === 'string' && m.weeklyFreeHours.trim() !== ''
          ? Number(m.weeklyFreeHours)
          : Number.NaN;
    const weeklyFreeHours = Number.isFinite(rawHours) && rawHours >= 0 ? rawHours : 6;
    const busyDays = Array.isArray(m.busyDays)
      ? m.busyDays.filter((d): d is string => typeof d === 'string')
      : [];
    const score = typeof m.score === 'number' && Number.isFinite(m.score) ? m.score : 0;

    members.push({
      id,
      name,
      role: m.role === 'leader' ? 'leader' : 'member',
      designation,
      weeklyFreeHours,
      busyDays,
      score,
    });
  }

  if (members.length === 0) {
    return NextResponse.json(
      { ok: false, error: 'At least one valid team member with id and name is required.' },
      { status: 400 }
    );
  }
  const projectTitle =
    typeof payload?.projectTitle === 'string' && payload.projectTitle.trim().length > 0
      ? payload.projectTitle.trim()
      : 'Student Team Project';
  const projectBrief =
    typeof payload?.projectBrief === 'string' ? payload.projectBrief.trim() : '';

  const { beginDate, deadline } = normalizeDateRange(
    typeof payload?.beginDate === 'string' ? payload.beginDate : undefined,
    typeof payload?.deadline === 'string' ? payload.deadline : undefined
  );

  const memberSummary = members.map((m) => ({
    id: m.id,
    name: m.name,
    designation: m.designation,
    weeklyFreeHours: m.weeklyFreeHours,
  }));

  const prompt = [
    'You are an academic project planner for EquiQueue.',
    `Project Title: ${projectTitle}`,
    `Project Brief: ${projectBrief || projectTitle}`,
    `Timeline: ${beginDate} to ${deadline}`,
    `Team Members: ${JSON.stringify(memberSummary)}`,
    'Decompose this project into 6 to 10 concrete tasks.',
    'Balance total estimatedHours proportionally to each member weeklyFreeHours and match skills.',
    'Return ONLY valid JSON with shape: { "tasks": [ ... ] } where each task has:',
    '{',
    '  "id": "t-1",',
    '  "title": "Task Title",',
    '  "description": "1 sentence description",',
    '  "estimatedHours": 2,',
    '  "complexity": "low" | "medium" | "high",',
    '  "requiredSkill": "Frontend",',
    '  "dueDate": "YYYY-MM-DD",',
    '  "assigneeId": "<existing member id>",',
    '  "status": "todo",',
    '  "points": 15',
    '}',
    'Constraints: estimatedHours between 1 and 6, points between 10 and 30, dueDate between beginDate and deadline.',
  ].join('\n');

  const geminiRaw = await generateGeminiJson<unknown>(prompt);
  const geminiTasks = validateGeminiTasks(geminiRaw, members, beginDate, deadline);

  if (geminiTasks) {
    const fairness = calculateFairnessSummary(members, geminiTasks);
    return NextResponse.json({
      ok: true,
      source: 'gemini' as const,
      tasks: geminiTasks,
      fairness,
    });
  }

  const fallbackTasks = buildFallbackTasks(
    projectTitle,
    projectBrief,
    beginDate,
    deadline,
    members
  );
  const fairness = calculateFairnessSummary(members, fallbackTasks);

  return NextResponse.json({
    ok: true,
    source: 'fallback' as const,
    tasks: fallbackTasks,
    fairness,
  });
}
