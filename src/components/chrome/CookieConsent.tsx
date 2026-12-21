'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Cookie } from 'lucide-react';
import { openOverlay, setPrefs, usePrefs } from '@/lib/prefs';
import Modal from './Modal';

export default function CookieConsent() {
  const { consentDecided, consentPreferences } = usePrefs();
  const [mounted, setMounted] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [prefChoice, setPrefChoice] = useState(true);

  useEffect(() => {
    setMounted(true);
    const onOpen = (e: Event) => {
      if ((e as CustomEvent).detail === 'cookies') {
        setPrefChoice(consentPreferences);
        setCustomizing(true);
      }
    };
    window.addEventListener('equiqueue:overlay', onOpen);
    return () => window.removeEventListener('equiqueue:overlay', onOpen);
  }, [consentPreferences]);

  const decide = (preferences: boolean) => {
    setPrefs({ consentDecided: true, consentPreferences: preferences });
    setCustomizing(false);
  };

  return (
    <>
      <AnimatePresence>
        {mounted && !consentDecided ? (
          <motion.div
            key="cookie-banner"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            role="region"
            aria-label="Cookie consent"
            className="fixed bottom-4 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                <Cookie className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-base font-bold tracking-[-0.02em] text-[var(--fg)]">
                  Your privacy, your call
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                  EquiQueue uses browser storage to keep your rooms working. With your OK we also remember
                  your language and accessibility settings. We run no ads or analytics.{' '}
                  <button type="button" onClick={() => openOverlay('privacy')} className="font-semibold text-[var(--fg)] underline underline-offset-2">
                    Privacy Policy
                  </button>
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => decide(true)} className="rounded-full bg-[var(--btn)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]">
                    Accept all
                  </button>
                  <button type="button" onClick={() => decide(false)} className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-sm font-semibold text-[var(--fg)] hover:border-[var(--fg)]">
                    Necessary only
                  </button>
                  <button type="button" onClick={() => setCustomizing(true)} className="rounded-full px-4 py-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--fg)]">
                    Customize
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Modal open={customizing} title="Cookie preferences" onClose={() => setCustomizing(false)}>
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">Strictly necessary</p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">Room data and your consent choice. Always on.</p>
            </div>
            <span className="rounded-full bg-[var(--sunken)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--muted)]">Required</span>
          </div>
          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">Preferences</p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">Remember language, theme, text size and accessibility settings.</p>
            </div>
            <input type="checkbox" checked={prefChoice} onChange={(e) => setPrefChoice(e.target.checked)} className="mt-1 h-5 w-5 accent-[#111315]" aria-label="Preferences cookies" />
          </label>
          <div className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] p-4 opacity-60">
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">Analytics &amp; advertising</p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">Not used by EquiQueue.</p>
            </div>
            <span className="rounded-full bg-[var(--sunken)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--muted)]">None</span>
          </div>
        </div>
        <button type="button" onClick={() => decide(prefChoice)} className="mt-5 w-full rounded-full bg-[var(--btn)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]">
          Save preferences
        </button>
      </Modal>
    </>
  );
}
