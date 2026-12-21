'use client';

import { useRoom } from '@/lib/useRoom';
import MvpLeaderboard from '@/components/MvpLeaderboard';
import RoomChat from '@/components/RoomChat';
import RoleSwitcher from '@/components/RoleSwitcher';
import { RebalanceDiffCard, TaskMatrix, UtilizationPanel } from '@/components/ProjectOverview';
import { PageTitle } from '@/components/dashboard/parts';

export default function TeamPage() {
  const r = useRoom();
  if (!r.room || !r.fairness || !r.activeMember) return <p className="text-sm text-[var(--muted)]">Loading…</p>;
  const isLeader = r.activeMember.role === 'leader';
  return (
    <>
      <PageTitle title="Team balance" sub="Utilization, AI rebalancing, verification and chat" />
      <div className="mb-5"><RoleSwitcher members={r.room.members} activeMemberId={r.activeMember.id} onSelectMember={r.setActiveMemberId} /></div>
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <RebalanceDiffCard proposal={r.room.activeProposal} members={r.room.members} tasks={r.room.tasks} isLeader={isLeader} isApplying={false} onApprove={r.approve} onReject={r.reject} onSwitchToLeader={r.switchToLeader} />
          <TaskMatrix tasks={r.room.tasks} members={r.room.members} />
        </div>
        <div className="space-y-5 lg:col-span-5">
          <UtilizationPanel fairness={r.fairness} isRebalancing={r.isRebalancing} onTriggerRebalance={r.triggerRebalance} />
          <MvpLeaderboard members={r.room.members} tasks={r.room.tasks} activeMember={r.activeMember} onVerifyTask={r.verify} onSwitchToLeader={r.switchToLeader} />
          <RoomChat messages={r.room.messages} activeMember={r.activeMember} onSendMessage={r.send} />
        </div>
      </div>
    </>
  );
}
