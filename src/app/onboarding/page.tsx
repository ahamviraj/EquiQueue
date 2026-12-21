import type { Metadata } from 'next';
import OnboardingFlow from '@/components/site/OnboardingFlow';
import { RoomProvider } from '@/lib/useRoom';

export const metadata: Metadata = { title: 'Welcome' };

export default function OnboardingPage() {
  return (
    <main id="main" className="bg-[var(--card)]">
      <RoomProvider><OnboardingFlow /></RoomProvider>
    </main>
  );
}
