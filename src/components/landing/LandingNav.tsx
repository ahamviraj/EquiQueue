'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, ShieldCheck, UserRound, X } from 'lucide-react';
import { openOverlay } from '@/lib/prefs';
import { useT } from '@/components/chrome/useT';
import EquiTaskMark from './EquiTaskMark';

export interface LandingNavProps {
  joinCodeInput?: string;
  onJoinCodeChange?: (value: string) => void;
  onJoinRoom?: (e: React.FormEvent<HTMLFormElement>) => void;
  onLaunchDemo: () => void;
  hasJoinError?: boolean;
}

export default function LandingNav({ onLaunchDemo }: LandingNavProps) {
  const t = useT();
  const [open, setOpen] = useState(false);

  const primary = [
    { href: '#features', label: t('nav.products') },
    { href: '#system', label: t('nav.how') },
    { href: '#enterprise', label: t('nav.enterprise') },
    { href: '#faq', label: t('nav.resources') },
  ];

  const linkCls =
    'rounded-full px-3.5 py-1.5 text-sm font-medium text-[#52525B] transition-colors hover:bg-[#F7F6F2] hover:text-[#111315]';

  return (
    <header className="sticky top-4 z-40 px-4 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-[var(--border-hairline)] bg-white/80 py-2 pl-4 pr-2 shadow-[0_8px_30px_rgba(17,19,21,0.06)] backdrop-blur-xl sm:pl-5"
      >
        {/* Left: brand + primary links */}
        <div className="flex items-center gap-2">
          <a href="#top" className="mr-2 flex items-center gap-2.5">
            <EquiTaskMark size={28} />
            <span className="font-display text-lg font-extrabold tracking-[-0.04em] text-[#111315]">EquiQueue</span>
          </a>
          <div className="hidden items-center xl:flex">
            {primary.map((l) => (
              <a key={l.href} href={l.href} className={linkCls}>
                {l.label}
              </a>
            ))}
          </div>
        </div>

        {/* Right: secondary links */}
        <div className="flex items-center gap-1">
          <div className="hidden items-center xl:flex">
            <button type="button" onClick={() => openOverlay('privacy')} className={`${linkCls} inline-flex items-center gap-1.5`}>
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t('nav.privacy')}
            </button>
            <button type="button" onClick={() => openOverlay('account')} className={`${linkCls} inline-flex items-center gap-1.5`}>
              <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
              {t('nav.account')}
            </button>
          </div>
          <button
            type="button"
            onClick={onLaunchDemo}
            className="group inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#111315] px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#D4F25A] hover:text-[#111315]"
          >
            <span className="hidden sm:inline">{t('nav.signin')}</span>
            <span className="sm:hidden">Get Started</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#111315] hover:bg-[#F7F6F2] xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-2 max-w-6xl rounded-3xl border border-[var(--border-hairline)] bg-white p-3 shadow-xl xl:hidden"
          >
            {primary.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-sm font-semibold text-[#111315] hover:bg-[#F7F6F2]">
                {l.label}
              </a>
            ))}
            <div className="my-2 h-px bg-[var(--border-hairline)]" />
            <button type="button" onClick={() => { setOpen(false); openOverlay('account'); }} className="block w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold text-[#111315] hover:bg-[#F7F6F2]">
              {t('nav.account')}
            </button>
            <button type="button" onClick={() => { setOpen(false); openOverlay('privacy'); }} className="block w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold text-[#111315] hover:bg-[#F7F6F2]">
              {t('nav.privacy')}
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
