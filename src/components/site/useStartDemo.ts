'use client';

import { useRouter } from 'next/navigation';
import { demoLogin } from '@/lib/session';

/** One-click demo: signs in the demo user and opens the full-screen project onboarding. */
export function useStartDemo() {
  const router = useRouter();
  return () => {
    demoLogin();
    router.push('/onboarding');
  };
}
