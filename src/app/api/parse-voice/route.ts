import { NextResponse } from 'next/server';
import { generateGeminiJson } from '@/lib/gemini';

interface ParsedMember {
  name: string;
  role: 'leader' | 'member';
  designation: string;
  weeklyFreeHours: number;
  busyDays: string[];
}

interface ParsedVoiceData {
  projectTitle: string;
  projectBrief: string;
  beginDate: string;
  deadline: string;
  members: ParsedMember[];
}

const VALID_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(base: Date, days: number): Date {
  const copy = new Date(base.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function normalizeIsoDate(value: unknown, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback;
  }
  const match = value.trim().match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match) {
    return fallback;
  }
  const parsed = new Date(`${match[1]}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || toIsoDate(parsed) !== match[1]) {
    return fallback;
  }
  return match[1];
}

function normalizeBusyDays(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const normalized: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string') {
      continue;
    }
    const lower = entry.trim().toLowerCase();
    const matched = VALID_DAYS.find((day) => lower.startsWith(day.toLowerCase()));
    if (matched && !normalized.includes(matched)) {
      normalized.push(matched);
    }
  }
  return normalized;
}

function validateGeminiVoicePayload(
  raw: unknown,
  transcript: string
): ParsedVoiceData | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.projectTitle !== 'string' || obj.projectTitle.trim().length === 0) {
    return null;
  }

  const today = new Date();
  const defaultBegin = toIsoDate(today);
  const defaultDeadline = toIsoDate(addDays(today, 7));

  const beginDate = normalizeIsoDate(obj.beginDate, defaultBegin);
  let deadline = normalizeIsoDate(obj.deadline, defaultDeadline);
  if (deadline < beginDate) {
    deadline = toIsoDate(addDays(new Date(`${beginDate}T00:00:00.000Z`), 7));
  }

  if (!Array.isArray(obj.members) || obj.members.length === 0) {
    return null;
  }

  const members: ParsedMember[] = [];
  for (let i = 0; i < obj.members.length; i += 1) {
    const item = obj.members[i];
    if (!item || typeof item !== 'object') {
      return null;
    }
    const m = item as Record<string, unknown>;
    if (typeof m.name !== 'string' || m.name.trim().length === 0) {
      return null;
    }
    const hours = Number(m.weeklyFreeHours);
    if (!Number.isFinite(hours) || hours < 1) {
      return null;
    }
    const role: 'leader' | 'member' =
      m.role === 'leader' ? 'leader' : i === 0 ? 'leader' : 'member';
    const designation =
      typeof m.designation === 'string' && m.designation.trim().length > 0
        ? m.designation.trim()
        : role === 'leader'
          ? 'Leader · Product & Coordination'
          : 'Team Member';

    members.push({
      name: m.name.trim(),
      role,
      designation,
      weeklyFreeHours: Math.round(hours * 10) / 10,
      busyDays: normalizeBusyDays(m.busyDays),
    });
  }

  if (members.length === 0) {
    return null;
  }

  const projectBrief =
    typeof obj.projectBrief === 'string' && obj.projectBrief.trim().length > 0
      ? obj.projectBrief.trim()
      : transcript.trim();

  return {
    projectTitle: obj.projectTitle.trim(),
    projectBrief,
    beginDate,
    deadline,
    members,
  };
}

function inferDesignation(snippet: string, isLeader: boolean): string {
  const lower = snippet.toLowerCase();
  const roles: string[] = [];
  if (/(front|ui|ux|design|css|react)/.test(lower)) roles.push('Frontend & UI');
  if (/(back|api|db|database|server|hosting|deploy)/.test(lower)) {
    roles.push('Backend & Hosting');
  }
  if (/(qa|test|research|doc|data|slide|pitch)/.test(lower)) {
    roles.push('Research & QA');
  }
  if (isLeader && roles.length === 0) {
    return 'Leader · Product & Pitch';
  }
  if (roles.length > 0) {
    return isLeader ? `Leader · ${roles[0]}` : roles[0];
  }
  return isLeader ? 'Leader · Product & Coordination' : 'General Contributor';
}

function extractBusyDaysFromText(snippet: string): string[] {
  const found: string[] = [];
  const lower = snippet.toLowerCase();
  for (const day of VALID_DAYS) {
    const regex = new RegExp(`\\b${day.toLowerCase()}(?:day|sday|nesday|rsday|rday)?\\b`);
    if (regex.test(lower)) {
      found.push(day);
    }
  }
  return found;
}

function parseTranscriptFallback(transcript: string): ParsedVoiceData {
  const cleaned = transcript.trim();
  const today = new Date();
  const beginDate = toIsoDate(today);
  const deadline = toIsoDate(addDays(today, 7));

  const firstSentence = cleaned.split(/[.!?\n]/)[0]?.trim() ?? '';
  const titleCandidate = firstSentence
    .replace(/^(we are building|building|project is|let's build|create)\s+/i, '')
    .slice(0, 64)
    .trim();
  const projectTitle =
    titleCandidate.length >= 4 ? titleCandidate : 'Student Team Web Project';

  const memberPattern =
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b([^.!?\n]{0,60}?)\b(\d+(?:\.\d+)?)\s*(?:[Hh](?:rs?|ours?)?|[Hh][Rr][Ss]?|[Hh][Oo][Uu][Rr][Ss]?)\b/g;
  const parsedMembers: ParsedMember[] = [];
  const seenNames = new Set<string>();

  let match: RegExpExecArray | null = memberPattern.exec(cleaned);
  while (match !== null) {
    const rawName = match[1].trim();
    const context = `${match[2]} ${match[0]}`;
    const hours = Number(match[3]);
    const lowerName = rawName.toLowerCase();

    if (
      !seenNames.has(lowerName) &&
      Number.isFinite(hours) &&
      hours >= 1 &&
      hours <= 80 &&
      !['Project', 'Team', 'Sprint', 'Deadline', 'Week'].includes(rawName)
    ) {
      seenNames.add(lowerName);
      const isLeader =
        parsedMembers.length === 0 || /\b(lead|leader|pm|captain)\b/i.test(context);
      parsedMembers.push({
        name: rawName,
        role: isLeader ? 'leader' : 'member',
        designation: inferDesignation(context, isLeader),
        weeklyFreeHours: Math.round(hours * 10) / 10,
        busyDays: extractBusyDaysFromText(context),
      });
    }
    match = memberPattern.exec(cleaned);
  }

  const members: ParsedMember[] =
    parsedMembers.length > 0
      ? parsedMembers
      : [
          {
            name: 'Alex Rivera',
            role: 'leader',
            designation: 'Leader · Product & Pitch',
            weeklyFreeHours: 8,
            busyDays: ['Tue'],
          },
          {
            name: 'Maya Lin',
            role: 'member',
            designation: 'Frontend & UI',
            weeklyFreeHours: 6,
            busyDays: ['Wed'],
          },
          {
            name: 'Leo Patel',
            role: 'member',
            designation: 'Backend & Hosting',
            weeklyFreeHours: 6,
            busyDays: ['Thu'],
          },
        ];

  return {
    projectTitle,
    projectBrief: cleaned,
    beginDate,
    deadline,
    members,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Please provide a project brief or voice transcript.' },
      { status: 400 }
    );
  }

  const transcript =
    body &&
    typeof body === 'object' &&
    typeof (body as Record<string, unknown>).transcript === 'string'
      ? ((body as Record<string, unknown>).transcript as string)
      : '';

  if (transcript.trim().length === 0) {
    return NextResponse.json(
      { ok: false, error: 'Please provide a project brief or voice transcript.' },
      { status: 400 }
    );
  }

  const todayIso = toIsoDate(new Date());
  const prompt = [
    'You are an academic project planner for EquiQueue.',
    `Today's ISO date is ${todayIso}.`,
    'Extract structured project setup JSON from the following student team transcript.',
    'Return ONLY valid JSON matching this exact shape:',
    '{',
    '  "projectTitle": "short concise title",',
    '  "projectBrief": "1-2 sentence summary",',
    '  "beginDate": "YYYY-MM-DD",',
    '  "deadline": "YYYY-MM-DD",',
    '  "members": [',
    '    {',
    '      "name": "Member Name",',
    '      "role": "leader" | "member",',
    '      "designation": "Role & Skill focus",',
    '      "weeklyFreeHours": 6,',
    '      "busyDays": ["Mon", "Wed"]',
    '    }',
    '  ]',
    '}',
    'Rules: weeklyFreeHours must be >= 1. Use synthetic names if unnamed. At least 1 member.',
    `Transcript: ${JSON.stringify(transcript.trim())}`,
  ].join('\n');

  const geminiRaw = await generateGeminiJson<unknown>(prompt);
  const validated = validateGeminiVoicePayload(geminiRaw, transcript);

  if (validated) {
    return NextResponse.json({
      ok: true,
      source: 'gemini' as const,
      data: validated,
    });
  }

  const fallbackData = parseTranscriptFallback(transcript);
  return NextResponse.json({
    ok: true,
    source: 'fallback' as const,
    data: fallbackData,
  });
}
