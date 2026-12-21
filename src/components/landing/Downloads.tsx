'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Laptop, Monitor, Smartphone, Tablet, Terminal } from 'lucide-react';

export const PLATFORMS = [
  { id: 'windows', name: 'Windows', icon: Monitor, file: 'EquiTask-Setup.exe', note: 'Windows 10 and 11' },
  { id: 'macos', name: 'macOS', icon: Laptop, file: 'EquiTask.dmg', note: 'Apple silicon & Intel' },
  { id: 'linux', name: 'Linux', icon: Terminal, file: 'equitask.AppImage', note: 'Ubuntu, Fedora, Arch' },
  { id: 'ios', name: 'iOS', icon: Smartphone, file: 'App Store', note: 'iPhone & iPad' },
  { id: 'android', name: 'Android', icon: Tablet, file: 'Google Play', note: 'Android 9 and up' },
] as const;

/** Fake download buttons: they show demo feedback and never download anything. */
export default function Downloads({ compact = false }: { compact?: boolean }) {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div>
      <ul className={`grid gap-3 ${compact ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {PLATFORMS.map(({ id, name, icon: Icon, file, note }) => (
          <li key={id}>
            <button type="button" onClick={() => setLast(name)} className="group flex min-h-[72px] w-full items-center gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--card)] p-4 text-left hover:border-[var(--accent)] hover:bg-[var(--sunken)]">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[var(--fg)]">Download for {name}</span>
                <span className="block truncate text-xs text-[var(--muted)]">{compact ? note : `${file} · ${note}`}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="min-h-[3rem]" aria-live="polite">
        <AnimatePresence mode="wait">
          {last ? (
            <motion.p key={last} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--fg)]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white"><Check className="h-3 w-3" aria-hidden="true" /></span>
              {last} native build coming soon — use EquiTask live in your browser right now.
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
