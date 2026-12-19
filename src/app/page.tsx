'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  Home,
  LayoutDashboard,
  Mic,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import FocusTaskCard from '@/components/FocusTaskCard';
import MvpLeaderboard from '@/components/MvpLeaderboard';
import {
  RebalanceDiffCard,
  TaskMatrix,
  UtilizationPanel,
} from '@/components/ProjectOverview';
import RoleSwitcher from '@/components/RoleSwitcher';
import RoomChat from '@/components/RoomChat';
import VoiceOnboarding from '@/components/VoiceOnboarding';
import { DEMO_ROOM_CODE } from '@/lib/demo-data';
import {
  applyRebalanceProposal,
  calculateFairnessSummary,
  generateRebalanceProposal,
} from '@/lib/fairness';
import {
  generateRoomCode,
  getOrCreateDemoRoom,
  loadRoomState,
  resetDemoRoom,
  saveRoomState,
  subscribeToRoom,
} from '@/lib/room-sync';
import type {
  ChatMessage,
  RebalanceProposal,
  RoomState,
  TeamMember,
} from '@/types/workload';

type AppMode = 'landing' | 'workspace';
type WorkspaceView = 'focus' | 'project';

function EquiTaskMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="equitask-grad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4F46E5" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="8" fill="url(#equitask-grad)" />
      <path
        d="M7 10.5H21M14 10.5V20M8.5 16.5L11.5 19.5M19.5 16.5L16.5 19.5"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getDefaultActiveMemberId(members: TeamMember[]): string {
  const firstMember = members.find((m) => m.role === 'member');
  return firstMember?.id ?? members[0]?.id ?? '';
}

function getLeaderId(members: TeamMember[]): string {
  return members.find((m) => m.role === 'leader')?.id ?? members[0]?.id ?? '';
}

function createChatMessage(
  senderId: string,
  senderName: string,
  text: string,
  type: ChatMessage['type']
): ChatMessage {
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    senderId,
    senderName,
    text,
    type,
    timestamp: new Date().toISOString(),
  };
}

export default function EquiTaskPage() {
  const [mode, setMode] = useState<AppMode>('landing');
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>('focus');
  const [room, setRoom] = useState<RoomState | null>(null);
  const [activeMemberId, setActiveMemberId] = useState<string>('');
  const [joinCodeInput, setJoinCodeInput] = useState<string>('');
  const [joinError, setJoinError] = useState<string>('');
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [draftRoomCode, setDraftRoomCode] = useState<string>('');
  const [isRebalancing, setIsRebalancing] = useState<boolean>(false);
  const [isApplyingProposal, setIsApplyingProposal] = useState<boolean>(false);

  const activeRoomCode = room?.roomCode ?? '';

  useEffect(() => {
    if (mode !== 'workspace' || !activeRoomCode) {
      return;
    }

    const unsubscribe = subscribeToRoom(activeRoomCode, (updatedRoom) => {
      setRoom(updatedRoom);
    });

    return () => {
      unsubscribe();
    };
  }, [mode, activeRoomCode]);

  const fairnessSummary = useMemo(() => {
    if (!room) {
      return null;
    }
    return calculateFairnessSummary(room.members, room.tasks);
  }, [room]);

  const activeMember = useMemo(() => {
    if (!room || room.members.length === 0) {
      return null;
    }
    return (
      room.members.find((m) => m.id === activeMemberId) ?? room.members[0]
    );
  }, [room, activeMemberId]);

  const persistRoom = (nextRoom: RoomState) => {
    const stamped: RoomState = {
      ...nextRoom,
      updatedAt: new Date().toISOString(),
    };
    setRoom(stamped);
    saveRoomState(stamped);
  };

  const enterWorkspace = (targetRoom: RoomState, selectMemberId?: string) => {
    setRoom(targetRoom);
    setActiveMemberId(selectMemberId ?? getDefaultActiveMemberId(targetRoom.members));
    setWorkspaceView('focus');
    setJoinError('');
    setMode('workspace');
  };

  const handleLaunchDemo = () => {
    const demoRoom = getOrCreateDemoRoom();
    enterWorkspace(demoRoom);
  };

  const handleResetDemo = () => {
    const freshDemo = resetDemoRoom();
    enterWorkspace(freshDemo);
  };

  const handleJoinRoom = (event?: React.FormEvent) => {
    if (event) {
      event.preventDefault();
    }

    const normalized = joinCodeInput.trim().toUpperCase();
    if (!normalized) {
      setJoinError('Enter a 6-character room code (e.g., AT9X2K).');
      return;
    }

    if (normalized === DEMO_ROOM_CODE) {
      const demoRoom = getOrCreateDemoRoom();
      enterWorkspace(demoRoom);
      return;
    }

    const loaded = loadRoomState(normalized);
    if (!loaded) {
      setJoinError(
        `Room "${normalized}" was not found in this browser. Try ${DEMO_ROOM_CODE} for Live Demo or create a new room.`
      );
      return;
    }

    enterWorkspace(loaded);
  };

  const handleOpenVoiceOnboarding = () => {
    setDraftRoomCode(generateRoomCode());
    setIsVoiceModalOpen(true);
  };

  const requestRebalanceProposal = async (
    targetRoom: RoomState,
    blockedTaskId?: string,
    reason?: string
  ) => {
    setIsRebalancing(true);
    try {
      const response = await fetch('/api/rebalance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          members: targetRoom.members,
          tasks: targetRoom.tasks,
          blockedTaskId,
          reason,
        }),
      });

      let proposal: RebalanceProposal | null = null;
      if (response.ok) {
        const data = (await response.json()) as {
          proposal?: RebalanceProposal | null;
        };
        proposal = data.proposal ?? null;
      } else {
        proposal = generateRebalanceProposal(
          targetRoom.members,
          targetRoom.tasks,
          blockedTaskId,
          reason
        );
      }

      if (proposal) {
        const notice = createChatMessage(
          'ai-coach',
          'EquiTask AI',
          `Proposed rebalance (${proposal.fairnessBefore}% → ${proposal.fairnessAfter}% fairness): ${proposal.reason}`,
          'rebalance_notice'
        );
        persistRoom({
          ...targetRoom,
          activeProposal: proposal,
          messages: [...targetRoom.messages, notice],
        });
      } else {
        const notice = createChatMessage(
          'ai-coach',
          'EquiTask AI',
          'Team workload is already balanced — no beneficial task swap needed right now.',
          'rebalance_notice'
        );
        persistRoom({
          ...targetRoom,
          messages: [...targetRoom.messages, notice],
        });
      }
    } catch {
      const fallback = generateRebalanceProposal(
        targetRoom.members,
        targetRoom.tasks,
        blockedTaskId,
        reason
      );
      if (fallback) {
        persistRoom({
          ...targetRoom,
          activeProposal: fallback,
        });
      }
    } finally {
      setIsRebalancing(false);
    }
  };

  const handleMarkDone = (taskId: string) => {
    if (!room || !activeMember) return;
    const targetTask = room.tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    const nextTasks = room.tasks.map((task) =>
      task.id === taskId ? { ...task, status: 'pending_review' as const } : task
    );

    const notice = createChatMessage(
      activeMember.id,
      activeMember.name,
      `${activeMember.name} submitted "${targetTask.title}" for Leader verification (+${targetTask.points ?? 25} MVP pts pending).`,
      'rebalance_notice'
    );

    persistRoom({
      ...room,
      tasks: nextTasks,
      messages: [...room.messages, notice],
    });
  };

  const handleRequestSwap = async (taskId: string, reason?: string) => {
    if (!room || !activeMember) return;
    const targetTask = room.tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    const effectiveReason = reason?.trim() || 'Requested help / swap';
    const nextTasks = room.tasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            status: 'blocked' as const,
            blockedReason: effectiveReason,
          }
        : task
    );

    const alertMsg = createChatMessage(
      'ai-coach',
      'EquiTask AI',
      `${activeMember.name} requested a swap on "${targetTask.title}" (${effectiveReason}). Computing capacity-safe reassignment...`,
      'ai_alert'
    );

    const updatedRoom: RoomState = {
      ...room,
      tasks: nextTasks,
      messages: [...room.messages, alertMsg],
    };
    persistRoom(updatedRoom);

    await requestRebalanceProposal(updatedRoom, taskId, effectiveReason);
  };

  const handleTriggerRebalance = async () => {
    if (!room) return;
    await requestRebalanceProposal(room);
  };

  const handleApproveRebalance = () => {
    if (!room || !room.activeProposal) return;
    setIsApplyingProposal(true);

    const proposal = room.activeProposal;
    const nextTasks = applyRebalanceProposal(room.tasks, proposal);
    const notice = createChatMessage(
      'ai-coach',
      'EquiTask AI',
      `Leader approved rebalance: fairness improved from ${proposal.fairnessBefore}% to ${proposal.fairnessAfter}%.`,
      'rebalance_notice'
    );

    persistRoom({
      ...room,
      tasks: nextTasks,
      activeProposal: null,
      messages: [...room.messages, notice],
    });

    setIsApplyingProposal(false);
  };

  const handleRejectRebalance = () => {
    if (!room) return;
    persistRoom({
      ...room,
      activeProposal: null,
    });
  };

  const handleVerifyTask = (taskId: string) => {
    if (!room) return;
    const targetTask = room.tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    const pts = targetTask.points ?? 25;
    const nextTasks = room.tasks.map((task) =>
      task.id === taskId ? { ...task, status: 'done' as const } : task
    );

    const nextMembers = room.members.map((member) =>
      member.id === targetTask.assigneeId
        ? { ...member, score: member.score + pts }
        : member
    );

    const assigneeName =
      room.members.find((m) => m.id === targetTask.assigneeId)?.name ??
      'Team Member';

    const notice = createChatMessage(
      'ai-coach',
      'EquiTask AI',
      `Leader verified "${targetTask.title}" — ${assigneeName} earned +${pts} MVP pts!`,
      'rebalance_notice'
    );

    persistRoom({
      ...room,
      members: nextMembers,
      tasks: nextTasks,
      messages: [...room.messages, notice],
    });
  };

  const handleSendMessage = (text: string) => {
    if (!room || !activeMember) return;
    const msg = createChatMessage(
      activeMember.id,
      activeMember.name,
      text,
      'user'
    );
    persistRoom({
      ...room,
      messages: [...room.messages, msg],
    });
  };

  const handleSwitchToLeader = () => {
    if (!room) return;
    setActiveMemberId(getLeaderId(room.members));
  };

  const voiceModal = isVoiceModalOpen && (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Voice Project Onboarding"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <div className="w-full max-w-3xl">
        <VoiceOnboarding
          initialRoomCode={draftRoomCode}
          onComplete={(newRoom) => {
            setIsVoiceModalOpen(false);
            enterWorkspace(newRoom, getLeaderId(newRoom.members));
          }}
          onCancel={() => setIsVoiceModalOpen(false)}
        />
      </div>
    </div>
  );

  if (mode === 'landing' || !room || !fairnessSummary || !activeMember) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
        {/* Minimal Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <EquiTaskMark />
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                EquiTask
              </span>
              <span className="hidden rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-800 sm:inline-flex">
                ATLAS 2026 · MG4
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <form onSubmit={handleJoinRoom} className="hidden items-center gap-1.5 md:flex">
                <input
                  type="text"
                  value={joinCodeInput}
                  onChange={(e) => {
                    setJoinCodeInput(e.target.value.toUpperCase());
                    if (joinError) setJoinError('');
                  }}
                  placeholder="Room code (AT9X2K)"
                  maxLength={6}
                  aria-label="Join room code"
                  className="h-10 w-40 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Join
                </button>
              </form>

              <button
                type="button"
                onClick={handleLaunchDemo}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 sm:text-sm"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                1-Click Live Demo
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
              Balance student team workloads{' '}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-emerald-800 ring-1 ring-emerald-200">
                <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                Fairly
              </span>{' '}
              — one task at a time.
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
              AI turns a spoken project brief into capacity-weighted tasks, spots
              overload before deadlines slip, and rebalances in one click.
            </p>

            {/* Primary Action Cluster */}
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={handleLaunchDemo}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95 sm:w-auto"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Launch 1-Click Live Demo
              </button>

              <button
                type="button"
                onClick={handleOpenVoiceOnboarding}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50 sm:w-auto"
              >
                <Users className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                Create Room (6-Char Code)
              </button>

              <button
                type="button"
                onClick={handleOpenVoiceOnboarding}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                Try Voice Onboarding
              </button>
            </div>

            {/* Inline Join Room Bar */}
            <form
              onSubmit={handleJoinRoom}
              className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2"
            >
              <input
                type="text"
                value={joinCodeInput}
                onChange={(e) => {
                  setJoinCodeInput(e.target.value.toUpperCase());
                  if (joinError) setJoinError('');
                }}
                placeholder="Enter 6-char room code (e.g., AT9X2K)"
                maxLength={6}
                aria-label="Enter 6-char room code"
                className="min-h-[40px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-xs uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Join Room
              </button>
            </form>

            {joinError && (
              <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
                {joinError}
              </p>
            )}
          </div>

          {/* Embedded Product Preview Frame */}
          <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 font-mono text-xs text-slate-500">
                  equitask.app/room/AT9X2K
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold tabular-nums text-emerald-800">
                66% <ArrowRight className="h-3 w-3" aria-hidden="true" /> 95% Fairness
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-800">
                    Before · Imbalanced (66%)
                  </span>
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                    1 OVERLOADED
                  </span>
                </div>
                <div className="mt-3 space-y-2.5 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-slate-800">
                      <span>Maya Patel (Frontend)</span>
                      <span className="font-mono font-bold tabular-nums text-rose-700">
                        8.0h / 6h (133%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-rose-100">
                      <div className="h-full w-full rounded-full bg-rose-500" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-medium text-slate-800">
                      <span>Sam Rivera (Research &amp; QA)</span>
                      <span className="font-mono font-semibold tabular-nums text-emerald-700">
                        4.0h / 9h (44%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full w-[44%] rounded-full bg-emerald-500" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    After 1-Click AI Swap (95%)
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    ALL BALANCED
                  </span>
                </div>
                <div className="mt-3 space-y-2.5 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-slate-800">
                      <span>Maya Patel (Frontend)</span>
                      <span className="font-mono font-semibold tabular-nums text-emerald-700">
                        4.5h / 6h (75%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-emerald-100">
                      <div className="h-full w-[75%] rounded-full bg-emerald-500" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-medium text-slate-800">
                      <span>Sam Rivera (Research &amp; QA)</span>
                      <span className="font-mono font-semibold tabular-nums text-emerald-700">
                        7.5h / 9h (83%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-emerald-100">
                      <div className="h-full w-[83%] rounded-full bg-emerald-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Step Visual Strip */}
          <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="font-mono text-xs font-bold text-indigo-600">01 · VOICE / BRIEF</p>
              <p className="mt-1 text-sm font-bold text-slate-900">Speak your project plan</p>
              <p className="mt-1 text-xs text-slate-600">
                Turn a 1-sentence brief + student free hours into a structured task plan.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="font-mono text-xs font-bold text-indigo-600">02 · AI FAIRNESS ENGINE</p>
              <p className="mt-1 text-sm font-bold text-slate-900">Spot overload early</p>
              <p className="mt-1 text-xs text-slate-600">
                Capacity-weighted math catches &gt;100% load and proposes Leader-approved swaps.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="font-mono text-xs font-bold text-indigo-600">03 · FOCUS MODE</p>
              <p className="mt-1 text-sm font-bold text-slate-900">One task at a time</p>
              <p className="mt-1 text-xs text-slate-600">
                Students see only their #1 priority task and earn Leader-verified MVP points.
              </p>
            </div>
          </div>
        </main>

        {voiceModal}
      </div>
    );
  }

  const isLeader = activeMember.role === 'leader';
  const topFairnessClass =
    fairnessSummary.fairnessScore >= 85
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : fairnessSummary.fairnessScore >= 70
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-rose-50 text-rose-800 border-rose-200';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Persistent Top Chrome */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <EquiTaskMark />
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                EquiTask
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-800">
                ROOM {room.roomCode}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums ${topFairnessClass}`}
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Fairness {fairnessSummary.fairnessScore}%
              </span>
            </div>
          </div>

          <RoleSwitcher
            members={room.members}
            activeMemberId={activeMember.id}
            onSelectMember={setActiveMemberId}
          />
        </div>
      </header>

      {/* Compact Dark Utility Strip */}
      <div className="bg-[#0B1120] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight sm:text-base">
              {room.projectTitle}
            </p>
            <p className="font-mono text-xs tabular-nums text-slate-400">
              {room.beginDate} &rarr; {room.deadline} · {room.members.length} members
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Focus Mode | Project View Toggle */}
            <div
              role="group"
              aria-label="Workspace view toggle"
              className="flex items-center rounded-xl bg-slate-800 p-1"
            >
              <button
                type="button"
                onClick={() => setWorkspaceView('focus')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  workspaceView === 'focus'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                Focus Mode
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceView('project')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  workspaceView === 'project'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
                Project View
              </button>
            </div>

            <button
              type="button"
              onClick={handleOpenVoiceOnboarding}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-100 transition-colors hover:bg-slate-700"
            >
              <Mic className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
              Try Voice Onboarding
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-100 transition-colors hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Reset 1-Click Demo
            </button>

            <button
              type="button"
              onClick={() => setMode('landing')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              Landing
            </button>
          </div>
        </div>
      </div>

      {/* Main 12-Column Grid */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column (7 cols): Focus & AI Rebalance */}
          <div className="space-y-6 lg:col-span-7">
            {workspaceView === 'focus' ? (
              <>
                <FocusTaskCard
                  member={activeMember}
                  tasks={room.tasks}
                  isRebalancing={isRebalancing}
                  onMarkDone={handleMarkDone}
                  onRequestSwap={handleRequestSwap}
                />
                <RebalanceDiffCard
                  proposal={room.activeProposal}
                  members={room.members}
                  tasks={room.tasks}
                  isLeader={isLeader}
                  isApplying={isApplyingProposal}
                  onApprove={handleApproveRebalance}
                  onReject={handleRejectRebalance}
                  onSwitchToLeader={handleSwitchToLeader}
                />
              </>
            ) : (
              <>
                <RebalanceDiffCard
                  proposal={room.activeProposal}
                  members={room.members}
                  tasks={room.tasks}
                  isLeader={isLeader}
                  isApplying={isApplyingProposal}
                  onApprove={handleApproveRebalance}
                  onReject={handleRejectRebalance}
                  onSwitchToLeader={handleSwitchToLeader}
                />
                <TaskMatrix tasks={room.tasks} members={room.members} />
              </>
            )}
          </div>

          {/* Right Column (5 cols): Fairness Engine, Verification Gate & Chat */}
          <div className="space-y-6 lg:col-span-5">
            <UtilizationPanel
              fairness={fairnessSummary}
              isRebalancing={isRebalancing}
              onTriggerRebalance={handleTriggerRebalance}
            />
            <MvpLeaderboard
              members={room.members}
              tasks={room.tasks}
              activeMember={activeMember}
              onVerifyTask={handleVerifyTask}
              onSwitchToLeader={handleSwitchToLeader}
            />
            <RoomChat
              messages={room.messages}
              activeMember={activeMember}
              onSendMessage={handleSendMessage}
            />
          </div>
        </div>
      </main>

      {voiceModal}
    </div>
  );
}
