'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  Loader2,
  Mic,
  MicOff,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { generateRoomCode, saveRoomState } from '@/lib/room-sync';
import type {
  ChatMessage,
  Complexity,
  RoomState,
  TaskItem,
  TeamMember,
} from '@/types/workload';

export interface VoiceOnboardingProps {
  initialRoomCode?: string;
  onComplete: (room: RoomState) => void;
  onCancel?: () => void;
  compact?: boolean;
  fullPage?: boolean;
}

type MicStatus = 'checking' | 'ready' | 'listening' | 'unavailable';
type AiSource = 'gemini' | 'fallback' | null;

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

const AVATAR_COLORS = [
  '#4A5E00',
  '#0D9488',
  '#EA580C',
  '#7C3AED',
  '#0284C7',
  '#D97706',
];

const SAMPLE_VOICE_SCRIPT =
  'We are building EcoTrack, a campus recycling and smart bin finder web app over the next 7 days. Our team has 4 students: Jordan Kim is the Leader handling Product & Pitch with 8 free hours per week, busy on Tuesday; Priya Nair is handling Frontend & UI with 6 free hours per week, busy on Wednesday and Friday; Marcus Cole is handling Backend & Hosting with 5 free hours per week, busy on Thursday; and Elena Brooks is handling Research & QA with 9 free hours per week, busy on Monday.';

function formatDateOffset(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

function createDefaultMembers(): TeamMember[] {
  return [
    {
      id: 'm-1',
      name: 'Jordan Kim',
      role: 'leader',
      designation: 'Leader · Product & Pitch',
      weeklyFreeHours: 8,
      busyDays: ['Tue'],
      score: 0,
      avatarColor: AVATAR_COLORS[0],
    },
    {
      id: 'm-2',
      name: 'Priya Nair',
      role: 'member',
      designation: 'Frontend & UI',
      weeklyFreeHours: 6,
      busyDays: ['Wed', 'Fri'],
      score: 0,
      avatarColor: AVATAR_COLORS[1],
    },
    {
      id: 'm-3',
      name: 'Marcus Cole',
      role: 'member',
      designation: 'Backend & Hosting',
      weeklyFreeHours: 5,
      busyDays: ['Thu'],
      score: 0,
      avatarColor: AVATAR_COLORS[2],
    },
  ];
}

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function normalizeAiSource(rawSource: unknown): AiSource {
  if (typeof rawSource !== 'string') {
    return null;
  }
  const lower = rawSource.toLowerCase();
  if (lower.includes('gemini')) {
    return 'gemini';
  }
  if (lower.includes('fallback') || lower.includes('algorithmic') || lower.includes('local')) {
    return 'fallback';
  }
  return null;
}

function normalizeComplexity(value: unknown): Complexity {
  if (value === 'low' || value === 'medium' || value === 'high') {
    return value;
  }
  return 'medium';
}

function extractParsedPayload(json: unknown): {
  projectTitle?: string;
  projectBrief?: string;
  beginDate?: string;
  deadline?: string;
  members?: TeamMember[];
  source: AiSource;
} {
  if (!json || typeof json !== 'object') {
    return { source: null };
  }

  const root = json as Record<string, unknown>;
  const nested =
    (root.data && typeof root.data === 'object' ? (root.data as Record<string, unknown>) : null) ??
    (root.parsed && typeof root.parsed === 'object'
      ? (root.parsed as Record<string, unknown>)
      : null) ??
    root;

  const source = normalizeAiSource(root.source ?? nested.source);

  const rawMembers = Array.isArray(nested.members) ? nested.members : undefined;
  const members: TeamMember[] | undefined = rawMembers
    ? rawMembers.map((item, idx) => {
        const m = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
        const role = m.role === 'leader' ? 'leader' : idx === 0 ? 'leader' : 'member';
        const hours = Number(m.weeklyFreeHours);
        return {
          id: typeof m.id === 'string' && m.id.trim() ? m.id : `m-${idx + 1}`,
          name: typeof m.name === 'string' && m.name.trim() ? m.name.trim() : `Member ${idx + 1}`,
          role,
          designation:
            typeof m.designation === 'string' && m.designation.trim()
              ? m.designation.trim()
              : role === 'leader'
                ? 'Leader · Product'
                : 'Team Member',
          weeklyFreeHours: Number.isFinite(hours) && hours >= 0 ? hours : 6,
          busyDays: Array.isArray(m.busyDays)
            ? m.busyDays.filter((d): d is string => typeof d === 'string')
            : [],
          score: typeof m.score === 'number' && Number.isFinite(m.score) ? m.score : 0,
          avatarColor:
            typeof m.avatarColor === 'string' && m.avatarColor.trim()
              ? m.avatarColor
              : AVATAR_COLORS[idx % AVATAR_COLORS.length],
        };
      })
    : undefined;

  return {
    projectTitle: typeof nested.projectTitle === 'string' ? nested.projectTitle : undefined,
    projectBrief: typeof nested.projectBrief === 'string' ? nested.projectBrief : undefined,
    beginDate: typeof nested.beginDate === 'string' ? nested.beginDate : undefined,
    deadline: typeof nested.deadline === 'string' ? nested.deadline : undefined,
    members,
    source,
  };
}

function extractTasksPayload(
  json: unknown,
  members: TeamMember[],
  fallbackDeadline: string
): { tasks: TaskItem[]; source: AiSource } {
  if (!json || typeof json !== 'object') {
    return { tasks: [], source: null };
  }

  const root = json as Record<string, unknown>;
  const nested =
    (root.data && typeof root.data === 'object' ? (root.data as Record<string, unknown>) : null) ??
    (root.plan && typeof root.plan === 'object' ? (root.plan as Record<string, unknown>) : null) ??
    root;

  const source = normalizeAiSource(root.source ?? nested.source);
  const rawTasks = Array.isArray(nested.tasks) ? nested.tasks : [];
  const memberIds = new Set(members.map((m) => m.id));
  const defaultAssignee = members[0]?.id ?? 'm-1';

  const tasks: TaskItem[] = rawTasks.map((item, idx) => {
    const t = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const rawHours = Number(t.estimatedHours);
    const estimatedHours = Number.isFinite(rawHours) && rawHours > 0 ? rawHours : 2;
    const rawAssignee = typeof t.assigneeId === 'string' ? t.assigneeId : defaultAssignee;
    const assigneeId = memberIds.has(rawAssignee)
      ? rawAssignee
      : (members[idx % Math.max(1, members.length)]?.id ?? defaultAssignee);
    const complexity = normalizeComplexity(t.complexity);
    const defaultPoints = complexity === 'high' ? 20 : complexity === 'medium' ? 15 : 10;

    return {
      id: typeof t.id === 'string' && t.id.trim() ? t.id : `t-${idx + 1}`,
      title: typeof t.title === 'string' && t.title.trim() ? t.title.trim() : `Task ${idx + 1}`,
      description:
        typeof t.description === 'string' && t.description.trim()
          ? t.description.trim()
          : 'Deliverable generated from project brief.',
      estimatedHours,
      complexity,
      requiredSkill: typeof t.requiredSkill === 'string' ? t.requiredSkill : undefined,
      dueDate:
        typeof t.dueDate === 'string' && t.dueDate.trim() ? t.dueDate : fallbackDeadline,
      assigneeId,
      status: 'todo',
      points: typeof t.points === 'number' && Number.isFinite(t.points) ? t.points : defaultPoints,
    };
  });

  return { tasks, source };
}

export default function VoiceOnboarding({
  initialRoomCode,
  onComplete,
  onCancel,
  compact = false,
  fullPage = false,
}: VoiceOnboardingProps) {
  const [micStatus, setMicStatus] = useState<MicStatus>('checking');
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');

  const [projectTitle, setProjectTitle] = useState<string>('');
  const [projectBrief, setProjectBrief] = useState<string>('');
  const [beginDate, setBeginDate] = useState<string>(() => formatDateOffset(0));
  const [deadline, setDeadline] = useState<string>(() => formatDateOffset(7));
  const [members, setMembers] = useState<TeamMember[]>(() => createDefaultMembers());

  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [aiSource, setAiSource] = useState<AiSource>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    const RecognitionCtor = getSpeechRecognitionConstructor();
    setMicStatus(RecognitionCtor ? 'ready' : 'unavailable');

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors on unmount
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setInterimTranscript('');
    setMicStatus(getSpeechRecognitionConstructor() ? 'ready' : 'unavailable');
  };

  const toggleListening = () => {
    if (micStatus === 'listening') {
      stopListening();
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setMicStatus('unavailable');
      return;
    }

    setErrorMessage(null);

    try {
      const recognition = new RecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalChunk += `${text} `;
          } else {
            interimChunk += text;
          }
        }

        if (finalChunk.trim()) {
          setTranscript((prev) => {
            const base = prev.trim();
            return base ? `${base} ${finalChunk.trim()}` : finalChunk.trim();
          });
        }
        setInterimTranscript(interimChunk);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicStatus('unavailable');
          setErrorMessage(
            'Microphone permission was denied. Click "Try Sample Voice Script" or type your brief below.'
          );
        } else {
          setMicStatus('ready');
          setErrorMessage(`Voice capture stopped (${event.error}). You can continue editing below.`);
        }
        setInterimTranscript('');
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        setInterimTranscript('');
        setMicStatus((prev) => (prev === 'unavailable' ? 'unavailable' : 'ready'));
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
      setMicStatus('listening');
    } catch {
      setMicStatus('unavailable');
      setErrorMessage('Could not start speech recognition. Use the sample script or type below.');
    }
  };

  const runParseVoice = async (textToParse: string) => {
    const cleaned = textToParse.trim();
    if (!cleaned) {
      setErrorMessage('Please speak, paste, or load the sample voice script first.');
      return;
    }

    setErrorMessage(null);
    setIsParsing(true);

    try {
      const response = await fetch('/api/parse-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: cleaned }),
      });

      if (!response.ok) {
        throw new Error(`Parser returned status ${response.status}`);
      }

      const json: unknown = await response.json();
      const parsed = extractParsedPayload(json);

      if (parsed.projectTitle) {
        setProjectTitle(parsed.projectTitle);
      }
      if (parsed.projectBrief) {
        setProjectBrief(parsed.projectBrief);
      }
      if (parsed.beginDate) {
        setBeginDate(parsed.beginDate);
      }
      if (parsed.deadline) {
        setDeadline(parsed.deadline);
      }
      if (parsed.members && parsed.members.length > 0) {
        setMembers(parsed.members);
      }
      setAiSource(parsed.source ?? 'fallback');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to parse brief.';
      setErrorMessage(`Could not parse brief (${message}). You can still edit the form manually.`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleTrySampleScript = async () => {
    if (micStatus === 'listening') {
      stopListening();
    }
    setTranscript(SAMPLE_VOICE_SCRIPT);
    await runParseVoice(SAMPLE_VOICE_SCRIPT);
  };

  const handleAddMember = () => {
    const nextIndex = members.length + 1;
    setMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}-${nextIndex}`,
        name: `Team Member ${nextIndex}`,
        role: 'member',
        designation: 'Contributor',
        weeklyFreeHours: 6,
        busyDays: [],
        score: 0,
        avatarColor: AVATAR_COLORS[(nextIndex - 1) % AVATAR_COLORS.length],
      },
    ]);
  };

  const handleRemoveMember = (memberId: string) => {
    if (members.length <= 1) {
      return;
    }
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  const updateMember = <K extends keyof TeamMember>(
    memberId: string,
    field: K,
    value: TeamMember[K]
  ) => {
    setMembers((prev) =>
      prev.map((member) => (member.id === memberId ? { ...member, [field]: value } : member))
    );
  };

  const toggleBusyDay = (memberId: string, day: string) => {
    setMembers((prev) =>
      prev.map((member) => {
        if (member.id !== memberId) {
          return member;
        }
        const exists = member.busyDays.includes(day);
        const busyDays = exists
          ? member.busyDays.filter((d) => d !== day)
          : [...member.busyDays, day];
        return { ...member, busyDays };
      })
    );
  };

  const handleGeneratePlan = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedTitle = projectTitle.trim();
    if (!trimmedTitle) {
      setErrorMessage('Please enter a project title or click "Try Sample Voice Script".');
      return;
    }

    const validMembers = members.filter((m) => m.name.trim().length > 0);
    if (validMembers.length === 0) {
      setErrorMessage('Please include at least one team member.');
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch('/api/decompose-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: trimmedTitle,
          projectBrief: projectBrief.trim() || trimmedTitle,
          beginDate,
          deadline,
          members: validMembers,
        }),
      });

      if (!response.ok) {
        throw new Error(`Planner returned status ${response.status}`);
      }

      const json: unknown = await response.json();
      const { tasks, source } = extractTasksPayload(json, validMembers, deadline);
      if (source) {
        setAiSource(source);
      }

      const roomCode = initialRoomCode?.trim().toUpperCase() || generateRoomCode();
      const now = new Date().toISOString();

      const welcomeMessage: ChatMessage = {
        id: `msg-welcome-${Date.now()}`,
        senderId: 'system-ai',
        senderName: 'EquiQueue Fairness Engine',
        text: `Room ${roomCode} created for "${trimmedTitle}". Generated ${tasks.length} capacity-weighted tasks across ${validMembers.length} team members.`,
        type: 'ai_alert',
        timestamp: now,
      };

      const roomState: RoomState = {
        roomCode,
        projectTitle: trimmedTitle,
        projectBrief: projectBrief.trim() || trimmedTitle,
        beginDate,
        deadline,
        members: validMembers,
        tasks,
        activeProposal: null,
        messages: [welcomeMessage],
        updatedAt: now,
      };

      saveRoomState(roomState);
      onComplete(roomState);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setErrorMessage(`Failed to generate balanced plan (${message}). Please try again.`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className={
        fullPage
          ? 'w-full text-[var(--fg)]'
          : 'w-full mx-auto bg-[var(--card)] border border-[var(--border-hairline)] rounded-3xl shadow-xl p-5 sm:p-8 text-[var(--fg)]'
      }
    >
      {/* Header */}
      {!fullPage && (
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-bold tracking-tight text-[var(--fg)]">
                Voice & Brief Onboarding
              </h2>
              {initialRoomCode && (
                <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--sunken)] text-[var(--fg)] border border-[var(--border-hairline)]">
                  ROOM {initialRoomCode.trim().toUpperCase()}
                </span>
              )}
              {aiSource === 'gemini' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  Gemini AI
                </span>
              )}
              {aiSource === 'fallback' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  <Wand2 className="w-3.5 h-3.5" />
                  Smart Fallback
                </span>
              )}
            </div>
            <p className="text-sm text-[var(--muted)] mt-1">
              Speak or paste your project brief — AI extracts team capacity and generates a balanced plan.
            </p>
          </div>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Close onboarding"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[var(--border-hairline)] text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--sunken)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Structured Editable Form */}
      <form
        onSubmit={handleGeneratePlan}
        className={`mt-6 grid gap-8 ${compact ? 'grid-cols-1' : 'lg:grid-cols-[1fr_1.45fr]'}`}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 space-y-5"
        >
      {/* Voice Capture + Sample Script Section */}
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--sunken)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            {micStatus === 'listening' && (
              <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                Listening...
              </span>
            )}
            {micStatus === 'ready' && (
              <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Mic ready
              </span>
            )}
            {(micStatus === 'unavailable' || micStatus === 'checking') && (
              <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Mic unavailable — use sample script or type below
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTrySampleScript}
              disabled={isParsing || isGenerating}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl bg-[var(--btn)] hover:bg-[var(--btn-hover)] text-white shadow-sm disabled:opacity-60 transition-colors"
            >
              {isParsing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              Try Sample Voice Script
            </button>

            <button
              type="button"
              onClick={toggleListening}
              disabled={micStatus === 'unavailable' || micStatus === 'checking'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl border transition-colors ${
                micStatus === 'listening'
                  ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                  : 'bg-[var(--card)] text-[var(--fg)] border-[var(--border-hairline)] hover:bg-[var(--sunken)] disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {micStatus === 'listening' ? (
                <>
                  <MicOff className="w-4 h-4" />
                  Stop Mic
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Start Voice Input
                </>
              )}
            </button>
          </div>
        </div>

        <label htmlFor="voice-transcript" className="sr-only">
          Spoken or typed project brief transcript
        </label>
        <textarea
          id="voice-transcript"
          rows={3}
          value={interimTranscript ? `${transcript} ${interimTranscript}`.trim() : transcript}
          onChange={(e) => {
            setInterimTranscript('');
            setTranscript(e.target.value);
          }}
          placeholder="Click 'Try Sample Voice Script' for a 1-click demo, use your mic, or type your team & project brief here..."
          className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
        />

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => runParseVoice(transcript)}
            disabled={isParsing || isGenerating || !transcript.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isParsing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            Parse Brief with AI
          </button>
        </div>
      </div>

      {/* Error Alert */}
      <AnimatePresence>
      {errorMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -10, height: 0 }}
          role="alert"
          className="overflow-hidden mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-300"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-300" />
          <span>{errorMessage}</span>
        </motion.div>
      )}
      </AnimatePresence>



        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="project-title"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-1.5"
            >
              Project Title
            </label>
            <input
              id="project-title"
              type="text"
              required
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g. EcoTrack — Campus Recycling & Smart Bin Finder"
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="project-brief"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-1.5"
            >
              Project Brief
            </label>
            <textarea
              id="project-brief"
              rows={2}
              value={projectBrief}
              onChange={(e) => setProjectBrief(e.target.value)}
              placeholder="Summarize core features, target users, and hackathon deliverables..."
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
            />
          </div>

          <div>
            <label
              htmlFor="begin-date"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-1.5"
            >
              <Calendar className="w-3.5 h-3.5" />
              Begin Date
            </label>
            <input
              id="begin-date"
              type="date"
              value={beginDate}
              onChange={(e) => setBeginDate(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 py-2.5 text-sm tabular-nums text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
            />
          </div>

          <div>
            <label
              htmlFor="deadline-date"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-1.5"
            >
              <Calendar className="w-3.5 h-3.5" />
              Deadline
            </label>
            <input
              id="deadline-date"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 py-2.5 text-sm tabular-nums text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
            />
          </div>
        </div>


        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 space-y-5"
        >
        {/* Team Members Section */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[var(--accent-text)]" />
              <h3 className="font-display text-sm font-bold text-[var(--fg)]">
                Team Capacity ({members.length} members)
              </h3>
            </div>
            <button
              type="button"
              onClick={handleAddMember}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] text-[var(--fg)] hover:bg-[var(--sunken)] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Member
            </button>
          </div>

          <div className="space-y-3">
            <AnimatePresence initial={false}>
            {members.map((member, index) => (
              <motion.div
                layout
                key={member.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24, scale: 0.97 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--sunken)] p-3.5 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[1.4fr_110px_1.4fr_96px_auto] gap-3 items-end">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={member.name}
                      onChange={(e) => updateMember(member.id, 'name', e.target.value)}
                      placeholder={`Member ${index + 1}`}
                      className="min-w-0 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-1">
                      Role
                    </label>
                    <select
                      value={member.role}
                      onChange={(e) =>
                        updateMember(
                          member.id,
                          'role',
                          e.target.value === 'leader' ? 'leader' : 'member'
                        )
                      }
                      className="min-w-0 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] px-2.5 py-2 text-sm text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                    >
                      <option value="leader">Leader</option>
                      <option value="member">Member</option>
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-1">
                      Skill / Focus
                    </label>
                    <input
                      type="text"
                      value={member.designation}
                      onChange={(e) => updateMember(member.id, 'designation', e.target.value)}
                      placeholder="e.g. Frontend & UI"
                      className="min-w-0 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-1">
                      Free Hrs/Wk
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={80}
                      step={0.5}
                      value={member.weeklyFreeHours}
                      onChange={(e) => {
                        const parsed = Number(e.target.value);
                        updateMember(
                          member.id,
                          'weeklyFreeHours',
                          Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
                        );
                      }}
                      className="min-w-0 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] px-3 py-2 text-sm tabular-nums text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                    />
                  </div>

                  <div className="sm:col-span-2 xl:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.id)}
                      disabled={members.length <= 1}
                      aria-label={`Remove ${member.name}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] text-[var(--muted)] hover:text-rose-300 hover:border-rose-500/30 hover:bg-rose-500/15 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Busy Days */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mr-1">
                    Busy Days:
                  </span>
                  {WEEKDAYS.map((day) => {
                    const isBusy = member.busyDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleBusyDay(member.id, day)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                          isBusy
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                            : 'bg-[var(--card)] text-[var(--muted)] border-[var(--border-hairline)] hover:bg-[var(--sunken)] hover:text-[var(--fg)]'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ))}
            </AnimatePresence>
          </div>
        </div>


        {/* Footer CTA */}
        <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 text-sm font-semibold rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] text-[var(--fg)] hover:bg-[var(--sunken)] transition-colors"
            >
              Cancel
            </button>
          ) : (
            <span className="text-xs text-[var(--muted)]">
              Saves locally & syncs across tabs via 6-char Room Code.
            </span>
          )}

          <button
            type="submit"
            disabled={isGenerating || isParsing}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[var(--btn)] hover:bg-[var(--btn-hover)] text-white rounded-xl shadow-sm disabled:opacity-60 transition-colors"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating Balanced Plan...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Balanced Plan
              </>
            )}
          </button>
        </div>

        </motion.div>
      </form>
    </div>
  );
}
