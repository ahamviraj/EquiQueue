'use client';

import type * as React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Mic, Plus, Sparkles } from 'lucide-react';

export interface HeroSectionProps {
  joinCodeInput: string;
  joinError: string;
  onJoinCodeChange: (value: string) => void;
  onJoinRoom: (e: React.FormEvent<HTMLFormElement>) => void;
  onLaunchDemo: () => void;
  onOpenVoiceOnboarding: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function HeroSection({
  joinCodeInput,
  joinError,
  onJoinCodeChange,
  onJoinRoom,
  onLaunchDemo,
  onOpenVoiceOnboarding,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  const fadeUp = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: EASE_OUT_EXPO },
        };

  const inputBorderClass = joinError
    ? 'border-[#F43F5E] focus:border-[#F43F5E]'
    : 'border-[var(--border-hairline)] focus:border-[#D94814]';

  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-5xl px-4 pb-10 pt-10 text-center sm:px-6 sm:pt-14"
    >
      <motion.div {...fadeUp(0)} className="flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#D94814]/20 bg-[#FFF0EB] px-3.5 py-1 font-mono text-xs font-semibold tracking-tight text-[#B83B0E]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D94814]" aria-hidden="true" />
          AI Workload Balancer · Focus Coach
        </span>
      </motion.div>

      <motion.h1
        id="hero-heading"
        {...fadeUp(0.08)}
        className="mx-auto mt-6 max-w-4xl font-display text-4xl font-bold tracking-tight text-[#111315] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]"
      >
        Balance student team workloads{' '}
        <span className="inline-flex items-center rounded-full border border-[#D94814]/25 bg-[#FFF0EB] px-4 py-0.5 text-[#B83B0E] align-baseline">
          Fairly
        </span>{' '}
        — one task at a time.
      </motion.h1>

      <motion.p
        {...fadeUp(0.16)}
        className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#52525B] sm:text-lg"
      >
        Turn messy capstone briefs or a 30-second voice note into a balanced sprint plan,
        real-time capacity telemetry, and a distraction-free focus queue.
      </motion.p>

      <motion.div
        {...fadeUp(0.24)}
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        <button
          type="button"
          onClick={onLaunchDemo}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#111315] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B83B0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94814]/50"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Launch 1-Click Live Demo
        </button>

        <button
          type="button"
          onClick={onOpenVoiceOnboarding}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#B83B0E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9E320C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94814]/50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create Room (6-Char Code)
        </button>

        <button
          type="button"
          onClick={onOpenVoiceOnboarding}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white px-5 py-2.5 text-sm font-semibold text-[#111315] shadow-sm transition-colors hover:border-[#D94814]/40 hover:bg-[#FFF0EB] hover:text-[#B83B0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94814]/40"
        >
          <Mic className="h-4 w-4 text-[#D94814]" aria-hidden="true" />
          Try Voice Onboarding
        </button>
      </motion.div>

      <motion.div {...fadeUp(0.32)} className="mx-auto mt-6 max-w-md">
        <form
          onSubmit={onJoinRoom}
          className="flex items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white/90 p-1.5 shadow-sm"
        >
          <input
            type="text"
            value={joinCodeInput}
            onChange={(e) => onJoinCodeChange(e.target.value.toUpperCase())}
            placeholder="Enter 6-char code (e.g. AT9X2K)"
            maxLength={6}
            aria-label="Enter 6-char room code"
            aria-invalid={Boolean(joinError) || undefined}
            className={`h-10 flex-1 rounded-full border bg-[#F7F6F2] px-4 font-mono text-xs uppercase tracking-wider text-[#111315] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#52525B]/75 focus:bg-white focus:outline-none ${inputBorderClass}`}
          />
          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#111315] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B83B0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94814]/50 sm:text-sm"
          >
            Join Room
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>

        {joinError ? (
          <p role="alert" className="mt-2 text-xs font-medium text-[#BE123C]">
            {joinError}
          </p>
        ) : null}
      </motion.div>
    </section>
  );
}
