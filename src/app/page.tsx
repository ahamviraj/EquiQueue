'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  CheckCircle2,
  FolderKanban,
  Home,
  LayoutDashboard,
  Mic,
  RotateCcw,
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
import EquiTaskMark from '@/components/landing/EquiTaskMark';
import FairnessWorkbench from '@/components/landing/FairnessWorkbench';
import FeatureSteps from '@/components/landing/FeatureSteps';
import HeroSection from '@/components/landing/HeroSection';
import LandingLoader from '@/components/landing/LandingLoader';
import LandingNav from '@/components/landing/LandingNav';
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
  const [showIntroLoader, setShowIntroLoader] = useState(true);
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
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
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
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#111315]/50 p-4 backdrop-blur-sm sm:items-center sm:p-6"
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

  const isLandingView = mode === 'landing' || !room || !fairnessSummary || !activeMember;
  const isLeader = activeMember?.role === 'leader';
  const topFairnessClass = fairnessSummary
    ? fairnessSummary.fairnessScore >= 85
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : fairnessSummary.fairnessScore >= 70
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-rose-50 text-rose-800 border-rose-200'
    : '';

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {isLandingView ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-studio-grid min-h-screen bg-[#F7F6F2] text-[#111315]"
          >
            <AnimatePresence>
              {showIntroLoader ? (
                <LandingLoader onComplete={() => setShowIntroLoader(false)} />
              ) : null}
            </AnimatePresence>

            <LandingNav
              joinCodeInput={joinCodeInput}
              onJoinCodeChange={(value) => {
                setJoinCodeInput(value);
                if (joinError) setJoinError('');
              }}
              onJoinRoom={handleJoinRoom}
              onLaunchDemo={handleLaunchDemo}
              hasJoinError={Boolean(joinError)}
            />

            <main>
              <HeroSection
                joinCodeInput={joinCodeInput}
                joinError={joinError}
                onJoinCodeChange={(value) => {
                  setJoinCodeInput(value);
                  if (joinError) setJoinError('');
                }}
                onJoinRoom={handleJoinRoom}
                onLaunchDemo={handleLaunchDemo}
                onOpenVoiceOnboarding={handleOpenVoiceOnboarding}
              />
              <FairnessWorkbench onLaunchDemo={handleLaunchDemo} />
              <FeatureSteps />
            </main>

            {voiceModal}
          </motion.div>
        ) : (
          <motion.div
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="min-h-screen bg-[#F7F6F2] text-[#111315]"
          >
            {/* Persistent Top Chrome */}
            <header className="sticky top-0 z-30 border-b border-[rgba(17,19,21,0.10)] bg-white/90 backdrop-blur">
              <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <EquiTaskMark />
                    <span className="font-display text-base font-bold tracking-tight text-[#111315]">
                      EquiTask
                    </span>
                    <span className="rounded-md border border-[rgba(17,19,21,0.10)] bg-[#F7F6F2] px-2 py-0.5 font-mono text-xs font-bold text-[#111315]">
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

            {/* Warm Studio Stone Utility Strip */}
            <div className="border-b border-[rgba(17,19,21,0.10)] bg-[#E6E5E0]/75 text-[#111315]">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
                <div className="min-w-0">
                  <p className="font-display truncate text-sm font-bold tracking-tight text-[#111315] sm:text-base">
                    {room.projectTitle}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-[#52525B]">
                    {room.beginDate} &rarr; {room.deadline} · {room.members.length} members
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Focus Mode | Project View Toggle */}
                  <div
                    role="group"
                    aria-label="Workspace view toggle"
                    className="flex items-center rounded-xl border border-[rgba(17,19,21,0.10)] bg-white p-1"
                  >
                    <button
                      type="button"
                      aria-pressed={workspaceView === 'focus'}
                      onClick={() => setWorkspaceView('focus')}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        workspaceView === 'focus'
                          ? 'bg-[#B83B0E] text-white shadow-sm'
                          : 'text-[#52525B] hover:text-[#111315]'
                      }`}
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                      Focus Mode
                    </button>
                    <button
                      type="button"
                      aria-pressed={workspaceView === 'project'}
                      onClick={() => setWorkspaceView('project')}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        workspaceView === 'project'
                          ? 'bg-[#B83B0E] text-white shadow-sm'
                          : 'text-[#52525B] hover:text-[#111315]'
                      }`}
                    >
                      <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
                      Project View
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenVoiceOnboarding}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[rgba(17,19,21,0.10)] bg-white px-3 py-1.5 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#F7F6F2]"
                  >
                    <Mic className="h-3.5 w-3.5 text-[#B83B0E]" aria-hidden="true" />
                    Try Voice Onboarding
                  </button>

                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[rgba(17,19,21,0.10)] bg-white px-3 py-1.5 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#F7F6F2]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
                    Reset 1-Click Demo
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode('landing')}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[rgba(17,19,21,0.10)] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#52525B] transition-colors hover:bg-white hover:text-[#111315]"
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
                        isLeader={Boolean(isLeader)}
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
                        isLeader={Boolean(isLeader)}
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
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
