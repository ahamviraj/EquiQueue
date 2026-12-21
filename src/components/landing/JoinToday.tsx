'use client';

import { ArrowUpRight, Laptop, Mic, Monitor, Smartphone, Terminal, Tablet } from 'lucide-react';
import { useT } from '@/components/chrome/useT';
import Reveal from '@/components/chrome/Reveal';

const PLATFORMS = [
  { name: 'Windows', icon: Monitor, note: 'Edge · Chrome · Firefox' },
  { name: 'macOS', icon: Laptop, note: 'Safari · Chrome · Firefox' },
  { name: 'Linux', icon: Terminal, note: 'Chrome · Firefox' },
  { name: 'iOS', icon: Smartphone, note: 'Safari · Chrome' },
  { name: 'Android', icon: Tablet, note: 'Chrome · Firefox' },
] as const;

export default function JoinToday({ onLaunchDemo, onOpenVoiceOnboarding }: { onLaunchDemo: () => void; onOpenVoiceOnboarding: () => void }) {
  const t = useT();
  return (
    <section id="join" aria-labelledby="join-heading" className="px-4 sm:px-6">
      <Reveal className="mx-auto max-w-6xl">
      <div data-keep className="bg-dark-grid relative overflow-hidden rounded-[2rem] bg-[#111315] px-6 py-16 sm:px-12 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D4F25A]">Get started</p>
            <h2 id="join-heading" className="mt-3 font-display text-5xl font-extrabold leading-[1] tracking-[-0.055em] text-white sm:text-7xl">
              {t('join.title')}
            </h2>
            <p className="mt-5 max-w-md text-base text-white/60">{t('join.sub')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={onLaunchDemo} className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#D4F25A] px-6 py-3 text-sm font-semibold text-[#111315] hover:bg-white">
                {t('cta.demo')}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
              <button type="button" onClick={onOpenVoiceOnboarding} className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
                <Mic className="h-4 w-4" aria-hidden="true" /> {t('cta.voice')}
              </button>
            </div>
          </div>

          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-white/50">{t('platforms.title')}</p>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {PLATFORMS.map(({ name, icon: Icon, note }) => (
                <li key={name} className="group rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-[#D4F25A]/50 hover:bg-white/[0.08]">
                  <Icon className="h-5 w-5 text-[#D4F25A] transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-white">{name}</p>
                  <p className="mt-0.5 text-[11px] text-white/50">{note}</p>
                </li>
              ))}
              <li className="col-span-2 flex items-center rounded-2xl border border-dashed border-white/15 p-4 text-xs leading-relaxed text-white/50 sm:col-span-1">
                Web app: no install. Voice input needs a Chromium-based browser.
              </li>
            </ul>
          </div>
        </div>

        <div id="enterprise" className="mt-14 flex flex-col items-start justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-xl font-extrabold tracking-[-0.03em] text-white">For schools, clubs &amp; organizations</p>
            <p className="mt-1 text-sm text-white/60">Shared dashboards, exports and single sign-on are planned. Tell us what your group needs.</p>
          </div>
          <a href="https://github.com/ahamviraj/EquiQueue/issues/new" target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#111315] hover:bg-[#D4F25A]">
            Get in touch <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
      </Reveal>
    </section>
  );
}
