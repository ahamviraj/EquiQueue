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
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--fg)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--card)]/80 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2"><Logo /></Link>
          <button
            type="button"
            onClick={handleSkipToDemo}
            className="min-h-[40px] rounded-full border border-[var(--border-hairline)] px-4 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--sunken)]"
          >
            Skip to Live Demo →
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <VoiceOnboarding onComplete={handleComplete} onCancel={handleSkipToDemo} />
      </div>
    </div>
  );
}
