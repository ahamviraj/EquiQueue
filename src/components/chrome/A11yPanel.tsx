'use client';

import { useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import CogWrench from '@/components/ui/CogWrench';
import { resetAccessibility, setPrefs, usePrefs, type Prefs } from '@/lib/prefs';
import { useT } from './useT';
import FloatingPanel from './FloatingPanel';

const TEXT_LABELS = ['100%', '112%', '125%', '140%'];

function Toggle({ label, hint, field }: { label: string; hint: string; field: keyof Pick<Prefs, 'reduceMotion' | 'highContrast' | 'underlineLinks' | 'readableSpacing' | 'customCursor'> }) {
  const prefs = usePrefs();
  const on = prefs[field];
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setPrefs({ [field]: !on })}
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] px-3.5 py-3 text-left hover:border-[var(--fg)]"
    >
      <span>
        <span className="block text-sm font-semibold text-[var(--fg)]">{label}</span>
        <span className="block text-xs text-[var(--muted)]">{hint}</span>
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-[var(--btn)]' : 'bg-[var(--track)]'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full transition-all ${on ? 'left-[22px] bg-[var(--accent)]' : 'left-0.5 bg-[var(--card)] shadow'}`} />
      </span>
    </button>
  );
}

export default function A11yPanel({ lift = false }: { lift?: boolean }) {
  const [open, setOpen] = useState(false);
  const prefs = usePrefs();
  const t = useT();

  return (
    <>
      <button
        type="button"
        data-fab
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t('a11y.title')}
        className={`fixed left-3 z-[70] flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--card)] text-[var(--accent-text)] shadow-xl hover:scale-105 sm:left-4 ${lift ? 'bottom-[4.75rem] lg:bottom-4' : 'bottom-3 sm:bottom-4'}`}
      >
        <CogWrench className="h-6 w-6" />
      </button>
      <FloatingPanel open={open} onClose={() => setOpen(false)} label={t('a11y.title')} side="left" offsetClass="">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold tracking-[-0.03em] text-[var(--fg)]">{t('a11y.title')}</h2>
          <button type="button" onClick={resetAccessibility} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-[var(--muted)] hover:text-[var(--fg)]">
            <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset
          </button>
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Theme</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(['light', 'dark'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={prefs.theme === mode}
              onClick={() => setPrefs({ theme: mode })}
              className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-semibold capitalize ${
                prefs.theme === mode ? 'border-[var(--fg)] bg-[var(--btn)] text-white' : 'border-[var(--border-hairline)] text-[var(--fg)]'
              }`}
            >
              {mode === 'light' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
              {mode}
            </button>
          ))}
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Text size</p>
        <div className="mt-2 grid grid-cols-4 gap-1.5" role="group" aria-label="Text size">
          {TEXT_LABELS.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={prefs.textStep === i}
              onClick={() => setPrefs({ textStep: i as Prefs['textStep'] })}
              className={`rounded-xl border px-2 py-2 font-mono text-xs font-semibold ${
                prefs.textStep === i ? 'border-[var(--fg)] bg-[var(--btn)] text-white' : 'border-[var(--border-hairline)] text-[var(--fg)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-2">
          <Toggle field="reduceMotion" label="Reduce motion" hint="Stops animations and transitions" />
          <Toggle field="highContrast" label="High contrast" hint="Stronger text and borders" />
          <Toggle field="underlineLinks" label="Underline links" hint="Makes links easier to spot" />
          <Toggle field="readableSpacing" label="Readable spacing" hint="More letter, word and line spacing" />
          <Toggle field="customCursor" label="Custom cursor" hint="Turn off to use your system cursor" />
        </div>
        {!prefs.consentPreferences ? (
          <p className="mt-3 text-[11px] text-[var(--muted)]">Settings apply now but won&rsquo;t be remembered until you allow preference cookies.</p>
        ) : null}
      </FloatingPanel>
    </>
  );
}
