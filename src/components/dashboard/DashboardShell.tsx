'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckSquare, CreditCard, Crown, FolderKanban, HardDrive, LayoutDashboard, LogOut, Moon, Scale, Search, Sun } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { demoLogin, saveUser, updateUser, useUser } from '@/lib/session';
import { setPrefs, usePrefs } from '@/lib/prefs';
import { useRoom } from '@/lib/useRoom';

const NAV = [
  { href: '/dashboard', label: 'Overview', short: 'Home', icon: LayoutDashboard },
  { href: '/dashboard/tasks', label: 'Tasks', short: 'Tasks', icon: CheckSquare },
  { href: '/dashboard/projects', label: 'Projects', short: 'Projects', icon: FolderKanban },
  { href: '/dashboard/team', label: 'Team balance', short: 'Team', icon: Scale },
  { href: '/dashboard/files', label: 'Files & sync', short: 'Files', icon: HardDrive },
  { href: '/dashboard/billing', label: 'Plans & billing', short: 'Plan', icon: CreditCard },
] as const;

function isActive(path: string, href: string) {
  return href === '/dashboard' ? path === href : path.startsWith(href);
}

export default function DashboardShell({ children }: { children: ReactNode }) {
  const user = useUser();
  const router = useRouter();
  const path = usePathname();
  const prefs = usePrefs();
  const { fairness, room } = useRoom();
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/dashboard/tasks?q=${encodeURIComponent(trimmed)}` : '/dashboard/tasks');
  };

  useEffect(() => {
    if (user === null) {
      const demo = demoLogin();
      saveUser({ ...demo, onboarded: true });
    } else if (user && !user.onboarded) {
      updateUser({ onboarded: true });
    }
  }, [user]);

  if (!user || !user.onboarded) {
    return <div className="grid min-h-dvh place-items-center text-sm text-[var(--muted)]">Loading your workspace…</div>;
  }

  const initials = `${user.firstName[0] ?? 'U'}${user.lastName[0] ?? ''}`.toUpperCase();
  const planLabel = user.plan === 'free' ? 'Free' : user.plan === 'standard' ? 'Standard' : 'Pro';
  const signOut = () => { saveUser(null); router.push('/'); };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      {/* Left navigation */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-[var(--border-hairline)] bg-[var(--card)]/90 p-4 backdrop-blur lg:flex">
        <div className="px-2 py-2"><Logo /></div>
        <nav aria-label="Dashboard" className="mt-6 flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={isActive(path, href) ? 'page' : undefined} className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold ${isActive(path, href) ? 'bg-[var(--btn)] text-white shadow-lg shadow-indigo-900/30' : 'text-[var(--muted)] hover:bg-[var(--sunken)] hover:text-[var(--fg)]'}`}>
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
        {user.plan === 'free' ? (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 p-4 text-white">
            <Crown className="h-6 w-6 text-amber-300" aria-hidden="true" />
            <p className="mt-2 font-display text-lg font-extrabold tracking-[-0.03em]">Upgrade your plan</p>
            <p className="mt-1 text-xs text-white/80">More rooms, members and unlimited AI rebalances.</p>
            <Link href="/dashboard/billing" className="mt-3 inline-flex min-h-[40px] items-center rounded-full bg-white px-4 text-xs font-bold text-indigo-700 hover:bg-indigo-50">Upgrade now</Link>
          </div>
        ) : (
          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--sunken)] p-4 text-sm"><p className="font-bold text-[var(--fg)]">{planLabel} plan</p><p className="text-xs text-[var(--muted)]">Thanks for upgrading (demo).</p></div>
        )}
      </aside>

      <div className="min-w-0 pb-20 lg:pb-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] glass" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <div className="lg:hidden"><Logo showWord={false} size={34} /></div>
            <form onSubmit={handleSearch} role="search" className="relative hidden max-w-sm flex-1 sm:block">
              <label className="block">
                <span className="sr-only">Search</span>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    const next = e.target.value;
                    setQuery(next);
                    if (next === '' && path === '/dashboard/tasks') {
                      router.push('/dashboard/tasks');
                    }
                  }}
                  placeholder="Search tasks, projects, files"
                  className="h-11 w-full rounded-full border border-[var(--border-hairline)] bg-[var(--sunken)] pl-10 pr-4 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
            </form>
            <div className="flex-1 sm:hidden" />
            {fairness ? <span className={`hidden rounded-full px-3 py-1.5 text-xs font-bold tabular-nums md:inline-flex ${fairness.fairnessScore >= 85 ? 'bg-emerald-500/15 text-emerald-300' : fairness.fairnessScore >= 70 ? 'bg-amber-500/15 text-amber-300' : 'bg-rose-500/15 text-rose-300'}`}>Fairness {fairness.fairnessScore}%</span> : null}
            {room ? <span className="hidden rounded-full border border-[var(--border-hairline)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--muted)] xl:inline-flex">ROOM {room.roomCode}</span> : null}
            {user.plan === 'free' ? <Link href="/dashboard/billing" className="hidden min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--btn)] px-4 text-sm font-semibold text-white hover:bg-[var(--btn-hover)] sm:inline-flex"><Crown className="h-4 w-4" aria-hidden="true" /> Upgrade plan</Link> : null}
            <div className="relative">
              <button type="button" onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} aria-label="Account menu" className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white ring-2 ring-[var(--border-hairline)]">{initials}</button>
              <AnimatePresence>
                {menu ? (
                  <motion.div role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} className="absolute right-0 top-14 z-50 w-64 rounded-2xl border border-[var(--border-hairline)] bg-[var(--card)] p-2 shadow-2xl">
                    <div className="px-3 py-2"><p className="truncate text-sm font-bold text-[var(--fg)]">{user.firstName} {user.lastName}</p><p className="truncate text-xs text-[var(--muted)]">{user.email}</p><p className="mt-1 text-xs font-semibold text-[var(--accent-text)]">{planLabel} plan{user.isDemo ? ' · demo user' : ''}</p></div>
                    <button type="button" role="menuitem" onClick={() => setPrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })} className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--sunken)]">{prefs.theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}{prefs.theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
                    <button type="button" role="menuitem" onClick={signOut} className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-[#FDA4AF] hover:bg-[var(--sunken)]"><LogOut className="h-4 w-4" aria-hidden="true" />Sign out</button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
      </div>

      {/* Mobile bottom tabs */}
      <nav aria-label="Dashboard mobile" className="safe-b fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-[var(--border-hairline)] bg-[var(--card)]/95 backdrop-blur lg:hidden">
        {NAV.map(({ href, short, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isActive(path, href) ? 'page' : undefined} className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${isActive(path, href) ? 'text-[var(--accent-text)]' : 'text-[var(--muted)]'}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />{short}
          </Link>
        ))}
      </nav>
    </div>
  );
}
