'use client';

import { useState } from 'react';
import { Check, Languages } from 'lucide-react';
import { LANGUAGES } from '@/lib/i18n';
import { setPrefs, usePrefs } from '@/lib/prefs';
import FloatingPanel from './FloatingPanel';

export default function LanguageSelector() {
  const [open, setOpen] = useState(false);
  const { lang } = usePrefs();
  return (
    <>
      <button
        type="button"
        data-fab
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Change language"
        className="fixed bottom-4 right-[4.25rem] z-[70] flex h-12 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--card)] px-4 text-sm font-semibold text-[var(--fg)] shadow-xl hover:scale-105"
      >
        <Languages className="h-4 w-4" aria-hidden="true" />
        <span className="font-mono uppercase">{lang}</span>
      </button>
      <FloatingPanel open={open} onClose={() => setOpen(false)} label="Language" side="right" offsetClass="right-4">
        <h2 className="font-display text-lg font-extrabold tracking-[-0.03em] text-[var(--fg)]">Language</h2>
        <ul className="mt-3 space-y-1.5">
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                onClick={() => {
                  setPrefs({ lang: l.code });
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold ${
                  lang === l.code ? 'border-[var(--fg)] bg-[var(--accent-soft)] text-[var(--fg)]' : 'border-[var(--border-hairline)] text-[var(--fg)] hover:border-[var(--fg)]'
                }`}
              >
                <span>{l.native} <span className="ml-1 text-xs font-normal text-[var(--muted)]">{l.label}</span></span>
                {lang === l.code ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-[var(--muted)]">Navigation, hero, and footer are translated. Other sections stay in English for now.</p>
      </FloatingPanel>
    </>
  );
}
