'use client';

import { ArrowRight, Globe, Laptop, Monitor, Smartphone, Tablet, Terminal } from 'lucide-react';
import { useStartDemo } from '@/components/site/useStartDemo';

export const PLATFORMS = [
  { id: 'windows', name: 'Windows', icon: Monitor, file: 'EquiQueue-Setup.exe', note: 'Windows 10 and 11' },
  { id: 'macos', name: 'macOS', icon: Laptop, file: 'EquiQueue.dmg', note: 'Apple silicon & Intel' },
  { id: 'linux', name: 'Linux', icon: Terminal, file: 'equiqueue.AppImage', note: 'Ubuntu, Fedora, Arch' },
  { id: 'ios', name: 'iOS', icon: Smartphone, file: 'App Store', note: 'iPhone & iPad' },
  { id: 'android', name: 'Android', icon: Tablet, file: 'Google Play', note: 'Android 9 and up' },
] as const;

const DESKTOP_PLATFORMS = [
  { id: 'windows', name: 'Windows', icon: Monitor },
  { id: 'macos', name: 'macOS', icon: Laptop },
  { id: 'linux', name: 'Linux', icon: Terminal },
] as const;

const MOBILE_PLATFORMS = [
  { id: 'android', name: 'Android', icon: Tablet },
  { id: 'ios', name: 'iOS', icon: Smartphone },
] as const;

export default function Downloads({ compact = false }: { compact?: boolean }) {
  const startDemo = useStartDemo();

  return (
    <div className={compact ? 'space-y-4' : 'space-y-6'}>
      {/* Tier 1: Featured Live Banner (FOR NOW) */}
      <section
        aria-label="Available on Web for All"
        className="rounded-3xl border border-emerald-400/35 bg-gradient-to-r from-emerald-500/15 via-[var(--sunken)] to-[var(--accent-soft)] p-6 sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
              <Globe className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  LIVE NOW
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  FOR NOW
                </span>
              </div>
              <h3 className="mt-2 font-display text-xl font-extrabold tracking-[-0.03em] text-[var(--fg)] sm:text-2xl">
                Available on Web for All
              </h3>
              <p className="mt-1 max-w-xl text-sm text-[var(--muted)]">
                Launch EquiQueue instantly in any desktop or mobile browser—zero installation required.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={startDemo}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-6 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]"
          >
            Open Web App
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Tiers 2 & 3: Desktop Apps & Mobile Companion (SOON) */}
      <div className="grid gap-4 md:grid-cols-2">
        <section
          aria-label="Desktop Apps coming soon"
          className="flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[var(--sunken)]/70 p-6"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Desktop Apps
              </span>
              <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--card)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                SOON
              </span>
            </div>
            <h3 className="mt-2 font-display text-lg font-extrabold tracking-[-0.02em] text-[var(--fg)]">
              Windows, macOS &amp; Linux
            </h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Native desktop apps will be available soon for Windows, macOS, and Linux.
            </p>
          </div>

          <ul className="mt-5 flex flex-wrap gap-2">
            {DESKTOP_PLATFORMS.map(({ id, name, icon: Icon }) => (
              <li
                key={id}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--fg)]"
              >
                <Icon className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="Mobile Companion coming soon"
          className="flex flex-col justify-between rounded-3xl border border-[var(--border-hairline)] bg-[var(--sunken)]/70 p-6"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Mobile Companion
              </span>
              <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--card)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                SOON
              </span>
            </div>
            <h3 className="mt-2 font-display text-lg font-extrabold tracking-[-0.02em] text-[var(--fg)]">
              Android &amp; iOS
            </h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Mobile companion for quick Check-In / Check-Out and live team status coming soon for Android and iOS.
            </p>
          </div>

          <ul className="mt-5 flex flex-wrap gap-2">
            {MOBILE_PLATFORMS.map(({ id, name, icon: Icon }) => (
              <li
                key={id}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--fg)]"
              >
                <Icon className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
