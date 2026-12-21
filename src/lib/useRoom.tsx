'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { applyRebalanceProposal, calculateFairnessSummary, calculateMemberUtilization, generateRebalanceProposal } from '@/lib/fairness';
import { generateRoomCode, getOrCreateDemoRoom, loadRoomState, resetDemoRoom, saveRoomState, subscribeToRoom } from '@/lib/room-sync';
import type { ChatMessage, FairnessSummary, RebalanceMove, RebalanceProposal, RoomState, TaskItem, TeamMember } from '@/types/workload';

const ACTIVE_KEY = 'equitask-active-room';

function msg(senderId: string, senderName: string, text: string, type: ChatMessage['type']): ChatMessage {
  return { id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, senderId, senderName, text, type, timestamp: new Date().toISOString() };
}

function simulateMemberUnavailable(
  members: TeamMember[],
  tasks: TaskItem[],
  memberId: string
): RebalanceProposal | null {
  const target = members.find((m) => m.id === memberId);
  const available = members.filter((m) => m.id !== memberId);
  if (!target || available.length === 0) return null;

  const movable = tasks
    .filter((t) => t.assigneeId === memberId && t.status !== 'done' && t.status !== 'pending_review' && !t.locked)
    .sort((a, b) => b.estimatedHours - a.estimatedHours);
  if (movable.length === 0) return null;

  let workingTasks = tasks.map((t) => ({ ...t }));
  const fairnessBefore = calculateFairnessSummary(members, workingTasks).fairnessScore;
  const moves: RebalanceMove[] = [];

  for (const task of movable) {
    const candidates = available.map((candidate) => {
      const nextTasks = workingTasks.map((t) => (t.id === task.id ? { ...t, assigneeId: candidate.id } : t));
      const utilization = calculateMemberUtilization(candidate, nextTasks).utilization;
      const skillMatch = Boolean(task.requiredSkill && candidate.designation.toLowerCase().includes(task.requiredSkill.toLowerCase()));
      return { candidate, utilization, skillMatch };
    });

    candidates.sort((a, b) => {
      const diff = a.utilization - b.utilization;
      if (Math.abs(diff) <= 0.05 && a.skillMatch !== b.skillMatch) return a.skillMatch ? -1 : 1;
      if (diff !== 0) return diff;
      return b.candidate.weeklyFreeHours - a.candidate.weeklyFreeHours;
    });

    const recipient = candidates[0]?.candidate;
    if (!recipient) continue;

    moves.push({
      taskId: task.id,
      taskTitle: task.title,
      estimatedHours: task.estimatedHours,
      fromId: target.id,
      fromName: target.name,
      toId: recipient.id,
      toName: recipient.name,
    });
    workingTasks = workingTasks.map((t) =>
      t.id === task.id
        ? { ...t, assigneeId: recipient.id, ...(t.status === 'blocked' ? { status: 'todo' as const, blockedReason: undefined } : {}) }
        : t
    );
  }

  if (moves.length === 0) return null;
  const fairnessAfter = calculateFairnessSummary(available, workingTasks).fairnessScore;

  return {
    id: `prop-sim-${Date.now()}`,
    reason: `What-If Simulation: ${target.name} unavailable — reassigned ${moves.length} task${moves.length === 1 ? '' : 's'} across remaining team.`,
    moves,
    fairnessBefore,
    fairnessAfter,
    createdAt: new Date().toISOString(),
  };
}

interface RoomCtx {
  room: RoomState | null;
  fairness: FairnessSummary | null;
  activeMember: TeamMember | null;
  setActiveMemberId: (id: string) => void;
  isRebalancing: boolean;
  persist: (next: RoomState) => void;
  createProject: (input: { title: string; brief: string; deadline: string; leaderName: string }) => RoomState;
  resetDemo: () => void;
  markDone: (taskId: string) => void;
  requestSwap: (taskId: string, reason?: string) => Promise<void>;
  triggerRebalance: () => Promise<void>;
  approve: () => void;
  reject: () => void;
  verify: (taskId: string) => void;
  send: (text: string) => void;
  switchToLeader: () => void;
  toggleCheckIn: (memberId?: string) => void;
  simulateUnavailable: (memberId: string) => void;
}

const Ctx = createContext<RoomCtx | null>(null);

export function useRoom(): RoomCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useRoom must be used inside <RoomProvider>');
  return c;
}

export function RoomProvider({ children }: { children: ReactNode }) {
  const [room, setRoom] = useState<RoomState | null>(null);
  const [activeMemberId, setActiveMemberId] = useState('');
  const [isRebalancing, setIsRebalancing] = useState(false);

  useEffect(() => {
    let code: string | null = null;
    try {
      code = window.localStorage.getItem(ACTIVE_KEY);
    } catch {
      /* ignore */
    }
    const loaded = (code && loadRoomState(code)) || getOrCreateDemoRoom();
    setRoom(loaded);
    setActiveMemberId(loaded.members.find((m) => m.role === 'leader')?.id ?? loaded.members[0]?.id ?? '');
  }, []);

  const code = room?.roomCode;
  useEffect(() => {
    if (!code) return;
    try {
      window.localStorage.setItem(ACTIVE_KEY, code);
    } catch {
      /* ignore */
    }
    return subscribeToRoom(code, (r) => setRoom(r));
  }, [code]);

  const fairness = useMemo(() => (room ? calculateFairnessSummary(room.members, room.tasks) : null), [room]);
  const activeMember = useMemo(() => (room ? room.members.find((m) => m.id === activeMemberId) ?? room.members[0] ?? null : null), [room, activeMemberId]);

  const persist = useCallback((next: RoomState) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    setRoom(stamped);
    saveRoomState(stamped);
  }, []);

  const createProject: RoomCtx['createProject'] = ({ title, brief, deadline, leaderName }) => {
    const base = getOrCreateDemoRoom();
    const code = generateRoomCode();
    const members = base.members.map((m) => (m.role === 'leader' ? { ...m, name: leaderName || m.name } : m));
    const next: RoomState = {
      ...base,
      roomCode: code,
      projectTitle: title || base.projectTitle,
      projectBrief: brief || base.projectBrief,
      deadline: deadline || base.deadline,
      members,
      activeProposal: null,
      messages: [],
      updatedAt: new Date().toISOString(),
    };
    saveRoomState(next);
    setRoom(next);
    setActiveMemberId(members.find((m) => m.role === 'leader')?.id ?? members[0].id);
    return next;
  };

  const resetDemo = () => {
    const fresh = resetDemoRoom();
    setRoom(fresh);
    setActiveMemberId(fresh.members.find((m) => m.role === 'leader')?.id ?? fresh.members[0].id);
  };

  const markDone = (taskId: string) => {
    if (!room || !activeMember) return;
    const t = room.tasks.find((x) => x.id === taskId);
    if (!t) return;
    persist({
      ...room,
      tasks: room.tasks.map((x) => (x.id === taskId ? { ...x, status: 'pending_review' as const } : x)),
      messages: [...room.messages, msg(activeMember.id, activeMember.name, `${activeMember.name} submitted "${t.title}" for Leader verification (+${t.points ?? 25} MVP pts pending).`, 'rebalance_notice')],
    });
  };

  const propose = async (target: RoomState, blockedTaskId?: string, reason?: string) => {
    setIsRebalancing(true);
    try {
      let proposal: RebalanceProposal | null = null;
      try {
        const res = await fetch('/api/rebalance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ members: target.members, tasks: target.tasks, blockedTaskId, reason }) });
        proposal = res.ok ? ((await res.json()) as { proposal?: RebalanceProposal | null }).proposal ?? null : generateRebalanceProposal(target.members, target.tasks, blockedTaskId, reason);
      } catch {
        proposal = generateRebalanceProposal(target.members, target.tasks, blockedTaskId, reason);
      }
      const notice = proposal
        ? msg('ai-coach', 'EquiTask AI', `Proposed rebalance (${proposal.fairnessBefore}% → ${proposal.fairnessAfter}% fairness): ${proposal.reason}`, 'rebalance_notice')
        : msg('ai-coach', 'EquiTask AI', 'Team workload is already balanced. No beneficial task swap needed right now.', 'rebalance_notice');
      persist({ ...target, activeProposal: proposal ?? target.activeProposal, messages: [...target.messages, notice] });
    } finally {
      setIsRebalancing(false);
    }
  };

  const requestSwap = async (taskId: string, reason?: string) => {
    if (!room || !activeMember) return;
    const t = room.tasks.find((x) => x.id === taskId);
    if (!t) return;
    const why = reason?.trim() || 'Requested help / swap';
    const updated: RoomState = {
      ...room,
      tasks: room.tasks.map((x) => (x.id === taskId ? { ...x, status: 'blocked' as const, blockedReason: why } : x)),
      messages: [...room.messages, msg('ai-coach', 'EquiTask AI', `${activeMember.name} requested a swap on "${t.title}" (${why}). Computing capacity-safe reassignment...`, 'ai_alert')],
    };
    persist(updated);
    await propose(updated, taskId, why);
  };

  const triggerRebalance = async () => {
    if (room) await propose(room);
  };

  const approve = () => {
    if (!room?.activeProposal) return;
    const p = room.activeProposal;
    persist({ ...room, tasks: applyRebalanceProposal(room.tasks, p), activeProposal: null, messages: [...room.messages, msg('ai-coach', 'EquiTask AI', `Leader approved rebalance: fairness improved from ${p.fairnessBefore}% to ${p.fairnessAfter}%.`, 'rebalance_notice')] });
  };

  const reject = () => {
    if (room) persist({ ...room, activeProposal: null });
  };

  const verify = (taskId: string) => {
    if (!room) return;
    const t = room.tasks.find((x) => x.id === taskId);
    if (!t) return;
    const pts = t.points ?? 25;
    const who = room.members.find((m) => m.id === t.assigneeId)?.name ?? 'Team Member';
    persist({
      ...room,
      members: room.members.map((m) => (m.id === t.assigneeId ? { ...m, score: m.score + pts } : m)),
      tasks: room.tasks.map((x) => (x.id === taskId ? { ...x, status: 'done' as const } : x)),
      messages: [...room.messages, msg('ai-coach', 'EquiTask AI', `Leader verified "${t.title}". ${who} earned +${pts} MVP pts!`, 'rebalance_notice')],
    });
  };

  const send = (text: string) => {
    if (!room || !activeMember) return;
    persist({ ...room, messages: [...room.messages, msg(activeMember.id, activeMember.name, text, 'user')] });
  };

  const switchToLeader = () => {
    if (room) setActiveMemberId(room.members.find((m) => m.role === 'leader')?.id ?? room.members[0].id);
  };

  const toggleCheckIn = (memberId?: string) => {
    if (!room) return;
    const targetId = memberId ?? activeMemberId;
    const target = room.members.find((m) => m.id === targetId);
    if (!target) return;
    const wasCheckedIn = Boolean((target as TeamMember & { checkedIn?: boolean }).checkedIn);
    const nextCheckedIn = !wasCheckedIn;
    const now = new Date().toISOString();
    const statusText = nextCheckedIn ? `${target.name} checked in for a work session.` : `${target.name} checked out.`;
    persist({
      ...room,
      members: room.members.map((m) =>
        m.id === targetId ? ({ ...m, checkedIn: nextCheckedIn, lastCheckIn: now } as TeamMember) : m
      ),
      messages: [...room.messages, msg(target.id, target.name, statusText, 'user')],
    });
  };

  const simulateUnavailable = (memberId: string) => {
    if (!room) return;
    const target = room.members.find((m) => m.id === memberId);
    if (!target) return;
    const proposal = simulateMemberUnavailable(room.members, room.tasks, memberId);
    const alertText = proposal
      ? `What-If Simulation: If ${target.name} is unavailable, ${proposal.moves.length} task${proposal.moves.length === 1 ? '' : 's'} can be reassigned (fairness ${proposal.fairnessBefore}% → ${proposal.fairnessAfter}%). Review the proposal to apply or dismiss.`
      : `What-If Simulation: ${target.name} has no movable active tasks to reassign right now.`;
    persist({
      ...room,
      activeProposal: proposal ?? room.activeProposal,
      messages: [...room.messages, msg('ai-coach', 'EquiTask AI', alertText, 'ai_alert')],
    });
  };

  return (
    <Ctx.Provider value={{ room, fairness, activeMember, setActiveMemberId, isRebalancing, persist, createProject, resetDemo, markDone, requestSwap, triggerRebalance, approve, reject, verify, send, switchToLeader, toggleCheckIn, simulateUnavailable }}>
      {children}
    </Ctx.Provider>
  );
}
