'use client';

import { useRouter } from 'next/navigation';
import { demoLogin, saveUser } from '@/lib/session';

/** One-click demo: signs in the demo user and opens the live Team Balance & Focus workspace. */
export function useStartDemo() {
  const router = useRouter();
  return () => {
    const user = demoLogin();
    saveUser({ ...user, onboarded: true });
    router.push('/dashboard/team');
  };
}
