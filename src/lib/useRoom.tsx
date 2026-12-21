'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { applyRebalanceProposal, calculateFairnessSummary, generateRebalanceProposal } from '@/lib/fairness';
import { generateRoomCode, getOrCreateDemoRoom, loadRoomState, resetDemoRoom, saveRoomState, subscribeToRoom } from '@/lib/room-sync';
import type { ChatMessage, FairnessSummary, RebalanceProposal, RoomState, TeamMember } from '@/types/workload';

const ACTIVE_KEY = 'equitask-active-room';

function msg(senderId: string, senderName: string, text: string, type: ChatMessage['type']): ChatMessage {
  return { id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, senderId, senderName, text, type, timestamp: new Date().toISOString() };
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

  return (
    <Ctx.Provider value={{ room, fairness, activeMember, setActiveMemberId, isRebalancing, persist, createProject, resetDemo, markDone, requestSwap, triggerRebalance, approve, reject, verify, send, switchToLeader }}>
      {children}
    </Ctx.Provider>
  );
}
