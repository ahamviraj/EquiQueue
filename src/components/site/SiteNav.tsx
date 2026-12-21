'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import SectionAura from '@/components/landing/SectionAura';
import { useUser } from '@/lib/session';

const LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/#how', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/download', label: 'Download' },
];

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const user = useUser();
  const signedIn = Boolean(user);

  return (
    <header className="sticky top-0 z-40 overflow-hidden border-b border-[var(--border-hairline)] glass">
      <SectionAura variant="indigo" className="opacity-60" />
      <div className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined} className={`rounded-full px-3.5 py-2 text-sm font-semibold hover:bg-[var(--sunken)] hover:text-[var(--fg)] ${pathname === l.href ? 'bg-[var(--sunken)] text-[var(--fg)]' : 'text-[var(--muted)]'}`}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {signedIn ? (
            <Link href="/dashboard" className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--btn)] px-5 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]">Dashboard</Link>
          ) : (
            <>
              <Link href="/login" className="hidden min-h-[44px] items-center rounded-full px-4 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--sunken)] sm:inline-flex">Sign in</Link>
              <Link href="/onboarding" className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--btn)] px-4 text-sm font-semibold text-white hover:bg-[var(--btn-hover)] sm:px-5">Try for free</Link>
            </>
          )}
          <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--fg)] md:hidden">
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.nav aria-label="Mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--card)] md:hidden">
            <div className="flex flex-col gap-1 p-4">
              {LINKS.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex min-h-[48px] items-center rounded-2xl px-4 text-base font-semibold text-[var(--fg)] hover:bg-[var(--sunken)]">{l.label}</Link>
              ))}
              {!signedIn ? <Link href="/login" onClick={() => setOpen(false)} className="flex min-h-[48px] items-center rounded-2xl px-4 text-base font-semibold text-[var(--accent-text)]">Sign in</Link> : null}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
