'use client';

import type * as React from 'react';
import { Sparkles } from 'lucide-react';
import EquiTaskMark from './EquiTaskMark';

export interface LandingNavProps {
  joinCodeInput: string;
  onJoinCodeChange: (value: string) => void;
  onJoinRoom: (e: React.FormEvent<HTMLFormElement>) => void;
  onLaunchDemo: () => void;
  hasJoinError?: boolean;
}

export default function LandingNav({
  joinCodeInput,
  onJoinCodeChange,
  onJoinRoom,
  onLaunchDemo,
  hasJoinError = false,
}: LandingNavProps) {
  const inputBorderClass = hasJoinError
    ? 'border-[#F43F5E] focus:border-[#F43F5E]'
    : 'border-[var(--border-hairline)] focus:border-[#D94814]';

  return (
    <header className="sticky top-4 z-40 px-4 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full border border-[var(--border-hairline)] bg-white/85 px-4 py-2 shadow-sm backdrop-blur-md sm:px-5"
      >
        <div className="flex items-center gap-2.5">
          <EquiTaskMark size={28} />
          <span className="font-display text-base font-bold tracking-tight text-[#111315] sm:text-lg">
            EquiTask
          </span>
          <span className="hidden rounded-full bg-[#FFF0EB] px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-[#D94814] sm:inline-flex">
            ATLAS 2026 · MG4
          </span>
        </div>

        <div className="flex items-center gap-2">
          <form onSubmit={onJoinRoom} className="hidden items-center gap-1.5 md:flex">
            <input
              type="text"
              value={joinCodeInput}
              onChange={(e) => onJoinCodeChange(e.target.value.toUpperCase())}
              placeholder="Code (AT9X2K)"
              maxLength={6}
              aria-label="Join room code"
              aria-invalid={hasJoinError || undefined}
              className={`h-9 w-36 rounded-full border bg-[#F7F6F2] px-3.5 font-mono text-xs uppercase text-[#111315] placeholder:normal-case placeholder:text-[#52525B]/70 focus:bg-white focus:outline-none ${inputBorderClass}`}
            />
            <button
              type="submit"
              className="min-h-[36px] rounded-full border border-[var(--border-hairline)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111315] transition-colors hover:border-[#D94814]/40 hover:bg-[#FFF0EB] hover:text-[#D94814] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94814]/40"
            >
              Join
            </button>
          </form>

          <button
            type="button"
            onClick={onLaunchDemo}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#111315] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#D94814] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94814]/50 sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            1-Click Live Demo
          </button>
        </div>
      </nav>
    </header>
  );
}
