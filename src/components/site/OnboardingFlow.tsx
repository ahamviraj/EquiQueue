'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Logo from '@/components/ui/Logo';
import VoiceOnboarding from '@/components/VoiceOnboarding';
import { demoLogin, getUser, saveUser } from '@/lib/session';
import { useRoom } from '@/lib/useRoom';
import type { RoomState } from '@/types/workload';

export default function OnboardingFlow() {
  const router = useRouter();
  const { persist } = useRoom();

  const ensureDemoOnboarded = () => {
    const current = getUser() ?? demoLogin();
    saveUser({ ...current, onboarded: true });
  };

  const handleComplete = (room: RoomState) => {
    persist(room);
    ensureDemoOnboarded();
    router.push('/dashboard/team');
  };

  const handleSkipToDemo = () => {
    ensureDemoOnboarded();
    router.push('/dashboard/team');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg)] text-[var(--fg)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border-hairline)] bg-[var(--card)]/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-3.5 sm:px-10">
          <Link href="/" className="inline-flex items-center gap-2">
            <Logo />
          </Link>
          <button
            type="button"
            onClick={handleSkipToDemo}
            className="min-h-[40px] rounded-full border border-[var(--border-hairline)] bg-[var(--sunken)]/60 px-4 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent)]/50 hover:bg-[var(--sunken)]"
          >
            Skip to Live Demo →
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10 sm:py-12">
        <div className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
              Workspace Setup
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl">
              Set up your team workspace
            </h1>
            <p className="text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              Speak your brief, try the 1-click sample script, or enter team capacity manually to generate a balanced plan.
            </p>
          </div>

          <VoiceOnboarding onComplete={handleComplete} onCancel={handleSkipToDemo} />
        </div>
      </main>
    </div>
  );
}
