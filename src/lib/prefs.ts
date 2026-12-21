'use client';

import { useSyncExternalStore } from 'react';

export type ThemeMode = 'light' | 'dark';
export type LangCode = 'en' | 'hi' | 'es' | 'fr';

export interface Prefs {
  theme: ThemeMode;
  textStep: 0 | 1 | 2 | 3; // 100% / 112.5% / 125% / 140%
  reduceMotion: boolean;
  highContrast: boolean;
  underlineLinks: boolean;
  readableSpacing: boolean;
  customCursor: boolean;
  lang: LangCode;
  consentDecided: boolean;
  consentPreferences: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  theme: 'light',
  textStep: 0,
  reduceMotion: false,
  highContrast: false,
  underlineLinks: false,
  readableSpacing: false,
  customCursor: true,
  lang: 'en',
  consentDecided: false,
  consentPreferences: false,
};

const KEY = 'equiqueue-prefs';
const CONSENT_KEY = 'equiqueue-consent';
let state: Prefs = DEFAULT_PREFS;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage blocked */
  }
}

function persist() {
  // Consent record is strictly necessary; everything else needs "preferences" consent.
  safeSet(
    CONSENT_KEY,
    JSON.stringify({
      decided: state.consentDecided,
      preferences: state.consentPreferences,
    })
  );
  if (state.consentPreferences) {
    const { consentDecided: _d, consentPreferences: _p, ...rest } = state;
    void _d;
    void _p;
    safeSet(KEY, JSON.stringify(rest));
  } else {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }
}

export function initPrefs() {
  const consentRaw = safeGet(CONSENT_KEY);
  const next: Prefs = { ...DEFAULT_PREFS };
  if (consentRaw) {
    try {
      const c = JSON.parse(consentRaw) as { decided?: boolean; preferences?: boolean };
      next.consentDecided = Boolean(c.decided);
      next.consentPreferences = Boolean(c.preferences);
    } catch {
      /* ignore */
    }
  }
  const stored = next.consentPreferences ? safeGet(KEY) : null;
  if (stored) {
    try {
      Object.assign(next, JSON.parse(stored) as Partial<Prefs>);
    } catch {
      /* ignore */
    }
  } else if (typeof window !== 'undefined' && window.matchMedia) {
    next.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  state = next;
  emit();
}

export function setPrefs(patch: Partial<Prefs>) {
  state = { ...state, ...patch };
  persist();
  emit();
}

export function resetAccessibility() {
  setPrefs({
    theme: DEFAULT_PREFS.theme,
    textStep: 0,
    reduceMotion: false,
    highContrast: false,
    underlineLinks: false,
    readableSpacing: false,
    customCursor: true,
  });
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => DEFAULT_PREFS
  );
}

/** Tiny event bus so any component can open a global overlay. */
export type OverlayId = 'privacy' | 'terms' | 'cookies' | 'account' | 'help';
export function openOverlay(id: OverlayId) {
  window.dispatchEvent(new CustomEvent('equiqueue:overlay', { detail: id }));
}
