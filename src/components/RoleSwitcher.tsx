'use client';

import { ShieldCheck, User } from 'lucide-react';
import type { TeamMember } from '@/types/workload';

interface RoleSwitcherProps {
  members: TeamMember[];
  activeMemberId: string;
  onSelectMember: (memberId: string) => void;
}

function getMemberLabel(member: TeamMember): string {
  if (member.role === 'leader') {
    return 'Leader (Admin)';
  }
  const firstName = member.name.trim().split(/\s+/)[0] || member.name;
  return `${firstName} · ${member.designation}`;
}

export default function RoleSwitcher({
  members,
  activeMemberId,
  onSelectMember,
}: RoleSwitcherProps) {
  return (
    <nav
      aria-label="Role switcher"
      className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[rgba(17,19,21,0.10)] bg-[#F7F6F2] p-1"
    >
      {members.map((member) => {
        const isActive = member.id === activeMemberId;
        const isLeader = member.role === 'leader';

        return (
          <button
            key={member.id}
            type="button"
            onClick={() => onSelectMember(member.id)}
            aria-pressed={isActive}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
              isActive
                ? 'bg-[#111315] text-white shadow-sm'
                : 'text-[#52525B] hover:bg-white hover:text-[#111315]'
            }`}
          >
            {isLeader ? (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{getMemberLabel(member)}</span>
          </button>
        );
      })}
    </nav>
  );
}
