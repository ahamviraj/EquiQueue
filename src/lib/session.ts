'use client';

import { useSyncExternalStore } from 'react';

/** Demo-only auth. Nothing here is a real account or backend: it is localStorage. */
export interface DemoUser {
  firstName: string;
  lastName: string;
  email: string;
  age: string;
  gender: string;
  occupation: string;
  discovery: string;
  plan: 'free' | 'standard' | 'pro';
  onboarded: boolean;
  isDemo: boolean;
}

export const DEMO_CREDENTIALS = { email: 'demo@equiqueue.example', password: 'demo1234' } as const;

export const DEMO_PROFILE: Omit<DemoUser, 'plan' | 'onboarded' | 'isDemo' | 'email'> = {
  firstName: 'Alex',
  lastName: 'Rivera',
  age: '17',
  gender: 'Prefer not to say',
  occupation: 'Student · Team leader',
  discovery: 'A friend or classmate',
};

const KEY = 'equiqueue-session';
const listeners = new Set<() => void>();
let cache: string | null | undefined;

function read(): string | null {
  if (cache !== undefined) return cache;
  try {
    cache = window.localStorage.getItem(KEY);
  } catch {
    cache = null;
  }
  return cache;
}

function emit() {
  listeners.forEach((l) => l());
}

export function getUser(): DemoUser | null {
  const raw = read();
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DemoUser;
  } catch {
    return null;
  }
}

export function saveUser(user: DemoUser | null) {
  try {
    if (user) window.localStorage.setItem(KEY, JSON.stringify(user));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* storage blocked */
  }
  cache = user ? JSON.stringify(user) : null;
  emit();
}

export function updateUser(patch: Partial<DemoUser>) {
  const u = getUser();
  if (u) saveUser({ ...u, ...patch });
}

export function demoLogin(): DemoUser {
  const user: DemoUser = { ...DEMO_PROFILE, email: DEMO_CREDENTIALS.email, plan: 'free', onboarded: false, isDemo: true };
  saveUser(user);
  return user;
}

/** Returns the stored user, `null` when signed out, or `undefined` before hydration. */
export function useUser(): DemoUser | null | undefined {
  const raw = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === KEY) {
          cache = undefined;
          cb();
        }
      };
      window.addEventListener('storage', onStorage);
      return () => {
        listeners.delete(cb);
        window.removeEventListener('storage', onStorage);
      };
    },
    () => (read() ?? 'null'),
    () => 'ssr'
  );
  if (raw === 'ssr') return undefined;
  if (raw === 'null') return null;
  try {
    return JSON.parse(raw) as DemoUser;
  } catch {
    return null;
  }
}

export const PLANS = [
  {
    id: 'free',
    name: 'Try for Free',
    tagline: 'For a single study group getting started',
    monthly: 0,
    annual: 0,
    cta: 'Start free',
    popular: false,
    features: ['1 active project room', 'Up to 4 members', 'Fairness score & overload flags', 'Focus Mode', '3 AI rebalances / month', '1 GB project files'],
    limits: ['No voice onboarding', 'Community support'],
  },
  {
    id: 'standard',
    name: 'Standard',
    tagline: 'For clubs and classes running several projects',
    monthly: 9,
    annual: 7,
    cta: 'Upgrade to Standard',
    popular: true,
    features: ['10 project rooms', 'Up to 12 members per room', 'Unlimited AI rebalances', 'Voice-to-onboarding', 'Verified MVP leaderboard', '25 GB project files with sync', 'Project notes & exports'],
    limits: ['Email support'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'For schools and organizations',
    monthly: 24,
    annual: 19,
    cta: 'Talk to sales',
    popular: false,
    features: ['Unlimited rooms & members', 'Analytics across all teams', 'Audit log & data history', 'Single sign-on (demo)', '250 GB project files', 'Priority support & onboarding'],
    limits: [],
  },
] as const;
