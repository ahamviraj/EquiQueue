'use client';

import type * as React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Mic, Sparkles } from 'lucide-react';
import { useT } from '@/components/chrome/useT';

export interface HeroSectionProps {
  joinCodeInput: string;
  joinError: string;
  onJoinCodeChange: (value: string) => void;
  onJoinRoom: (e: React.FormEvent<HTMLFormElement>) => void;
  onLaunchDemo: () => void;
  onOpenVoiceOnboarding: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const PREVIEW_MEMBERS = [
  { name: 'Leo', pct: 130, hours: '6.5h / 5h', over: true },
  { name: 'Sam', pct: 50, hours: '4.5h / 9h', over: false },
  { name: 'Ava', pct: 78, hours: '7.0h / 9h', over: false },
] as const;

function ProductPreview({ onLaunchDemo }: { onLaunchDemo: () => void }) {
  return (
    <div className="relative mx-auto mt-14 max-w-5xl">
      <div className="rounded-[2rem] border border-[var(--border-hairline)] bg-[#E6E5E0]/70 p-2.5 shadow-[0_40px_80px_-30px_rgba(17,19,21,0.25)] sm:p-4">
        <div className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-white text-left">
          <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] bg-[#F7F6F2] px-4 py-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F43F5E]/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]/70" />
            </div>
            <span className="rounded-md border border-[var(--border-hairline)] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-[#111315]">
              ROOM AT9X2K
            </span>
            <span className="ml-auto hidden rounded-full bg-[#F0FAC8] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#4A5E00] sm:inline">
              Fairness 66%
            </span>
          </div>

          <div className="grid gap-4 p-4 sm:grid-cols-5 sm:p-6">
            <div className="rounded-2xl border border-[var(--border-hairline)] p-5 sm:col-span-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] px-2.5 py-1 text-[11px] font-semibold text-[#D4F25A]">
                  <Sparkles className="h-3 w-3" aria-hidden="true" /> Priority #1
                </span>
                <span className="font-mono text-[11px] text-[#52525B]">Due Fri · 3.5h</span>
              </div>
              <p className="mt-4 font-display text-xl font-bold tracking-[-0.03em] text-[#111315]">
                Deploy the API &amp; set up hosting
              </p>
              <p className="mt-1.5 text-sm text-[#52525B]">
                One task at a time. Everything else stays hidden until this one is done.
              </p>
              <div className="mt-5 flex gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] px-3.5 py-1.5 text-xs font-semibold text-white">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" /> Mark done
                </span>
                <span className="inline-flex rounded-full border border-[#F43F5E]/30 bg-[#F43F5E]/5 px-3.5 py-1.5 text-xs font-semibold text-[#BE123C]">
                  Request swap
                </span>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border-hairline)] bg-[#F7F6F2]/60 p-5 sm:col-span-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                Weekly load
              </p>
              {PREVIEW_MEMBERS.map((m) => (
                <div key={m.name}>
                  <div className="flex justify-between font-mono text-[11px] font-semibold tabular-nums text-[#111315]">
                    <span>{m.name}</span>
                    <span>{m.hours}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#E6E5E0]">
                    <div
                      className={`h-full rounded-full ${m.over ? 'bg-[#F43F5E]' : 'bg-[#10B981]'}`}
                      style={{ width: `${Math.min(m.pct, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="animate-float-soft absolute -bottom-8 right-0 hidden w-72 rounded-2xl border border-[var(--border-hairline)] bg-white p-4 text-left shadow-[0_20px_50px_-15px_rgba(17,19,21,0.3)] md:block lg:-right-6">
        <div className="flex items-center gap-2">
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#D4F25A]">
            <span className="animate-pulse-ring absolute inset-0 rounded-full bg-[#D4F25A]" aria-hidden="true" />
            <Sparkles className="relative h-3 w-3 text-[#111315]" aria-hidden="true" />
          </span>
          <span className="text-xs font-bold text-[#111315]">EquiQueue AI</span>
        </div>
        <p className="mt-2.5 font-mono text-[11px] leading-relaxed text-[#52525B]">
          Leo is at 130%. Move &ldquo;Deploy API&rdquo; to Sam for <span className="font-bold text-[#111315]">+29% fairness</span>?
        </p>
        <button
          type="button"
          onClick={onLaunchDemo}
          className="mt-3 inline-flex rounded-full bg-[#111315] px-3 py-1 text-[11px] font-semibold text-[#D4F25A] transition-colors hover:bg-[#2B2F33]"
        >
          Try it live
        </button>
      </div>
    </div>
  );
}

export default function HeroSection({
  joinCodeInput,
  joinError,
  onJoinCodeChange,
  onJoinRoom,
  onLaunchDemo,
  onOpenVoiceOnboarding,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const t = useT();

  const fadeUp = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: EASE_OUT_EXPO },
        };

  const inputBorderClass = joinError
    ? 'border-[#F43F5E]'
    : 'border-[var(--border-hairline)] focus:border-[#111315]';

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="mx-auto max-w-6xl px-4 pb-20 pt-16 text-center sm:px-6 sm:pt-24"
    >
      <motion.div {...fadeUp(0)} className="flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-[#111315] shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
          ATLAS 2026 · MG4 · Team Workload Balancer
        </span>
      </motion.div>

      <motion.h1
        id="hero-heading"
        {...fadeUp(0.08)}
        className="mx-auto mt-7 max-w-5xl font-display text-[2.75rem] font-extrabold leading-[1.02] tracking-[-0.055em] text-[#111315] sm:text-7xl lg:text-[5.5rem]"
      >
        {t('hero.a')}{' '}
        <span className="inline-block -rotate-1 rounded-[1.25rem] bg-[#D4F25A] px-4 pb-1 sm:px-6">
          {t('hero.b')}
        </span>{' '}
        {t('hero.c')}
      </motion.h1>

      <motion.p
        {...fadeUp(0.16)}
        className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#52525B] sm:text-lg"
      >
        {t('hero.sub')}
      </motion.p>

      <motion.div {...fadeUp(0.24)} className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onLaunchDemo}
          className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#111315] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D4F25A] hover:text-[#111315] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111315]/40"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {t('cta.demo')}
        </button>
        <button
          type="button"
          onClick={onOpenVoiceOnboarding}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white px-6 py-3 text-sm font-semibold text-[#111315] shadow-sm transition-colors hover:border-[#111315] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111315]/30"
        >
          <Mic className="h-4 w-4" aria-hidden="true" />
          {t('cta.voice')}
        </button>
      </motion.div>

      <motion.div {...fadeUp(0.32)} className="mx-auto mt-5 max-w-sm">
        <form onSubmit={onJoinRoom} className="flex items-center gap-2">
          <input
            type="text"
            value={joinCodeInput}
            onChange={(e) => onJoinCodeChange(e.target.value.toUpperCase())}
            placeholder="Have a code? AT9X2K"
            maxLength={6}
            aria-label="Enter 6-char room code"
            aria-invalid={Boolean(joinError) || undefined}
            className={`h-11 flex-1 rounded-full border bg-white px-4 text-center font-mono text-xs uppercase tracking-widest text-[#111315] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#52525B] focus:outline-none ${inputBorderClass}`}
          />
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#E6E5E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111315]/30"
          >
            {t('cta.join')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>
        {joinError ? (
          <p role="alert" className="mt-2 text-xs font-medium text-[#BE123C]">
            {joinError}
          </p>
        ) : null}
      </motion.div>

      <motion.div
        id="product"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 40 }}
        animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4, ease: EASE_OUT_EXPO }}
      >
        <ProductPreview onLaunchDemo={onLaunchDemo} />
      </motion.div>
    </section>
  );
}
