'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckSquare, FolderKanban, GraduationCap, HardDrive, LayoutDashboard, LogOut, Moon, Plus, Scale, Search, Settings, ShieldCheck, Sun, User } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import RoleSwitcher from '@/components/RoleSwitcher';
import { demoLogin, saveUser, updateUser, useUser } from '@/lib/session';
import { setPrefs, usePrefs } from '@/lib/prefs';
import { useRoom } from '@/lib/useRoom';

const NAV = [
  { href: '/dashboard', label: 'Overview', short: 'Home', icon: LayoutDashboard },
  { href: '/dashboard/tasks', label: 'Tasks', short: 'Tasks', icon: CheckSquare },
  { href: '/dashboard/projects', label: 'Projects', short: 'Projects', icon: FolderKanban },
  { href: '/dashboard/team', label: 'Team balance', short: 'Team', icon: Scale },
  { href: '/dashboard/files', label: 'Files & sync', short: 'Files', icon: HardDrive },
  { href: '/dashboard/settings', label: 'Settings', short: 'Settings', icon: Settings },
] as const;

function isActive(path: string, href: string) {
  return href === '/dashboard' ? path === href : path.startsWith(href);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function DashboardShell({ children }: { children: ReactNode }) {
  const user = useUser();
  const router = useRouter();
  const path = usePathname();
  const prefs = usePrefs();
  const { fairness, room, activeMember, setActiveMemberId } = useRoom();
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState('');
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenu(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [menu]);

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

  const planLabel = user.plan === 'free' ? 'Free' : user.plan === 'standard' ? 'Standard' : 'Pro';
  const displayName = activeMember ? activeMember.name : `${user.firstName} ${user.lastName}`;
  const displaySub = activeMember ? activeMember.designation : user.email;
  const displayRole = activeMember
    ? activeMember.role === 'leader'
      ? 'Leader (Admin)'
      : 'Teammate'
    : `${planLabel} plan${user.isDemo ? ' · demo user' : ''}`;
  const initials = activeMember
    ? getInitials(activeMember.name)
    : `${user.firstName[0] ?? 'U'}${user.lastName[0] ?? ''}`.toUpperCase();
  const signOut = () => { saveUser(null); router.push('/'); };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      {/* Left navigation */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-[var(--border-hairline)] bg-[var(--card)]/90 p-4 backdrop-blur lg:flex">
        <div className="px-2 py-2"><Logo /></div>
        <Link
          href="/dashboard/projects?new=1"
          className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--btn)] px-4 text-sm font-semibold text-white shadow-lg shadow-black/15 hover:bg-[var(--btn-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Project
        </Link>
        <nav aria-label="Dashboard" className="mt-4 flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={isActive(path, href) ? 'page' : undefined} className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold ${isActive(path, href) ? 'bg-[var(--btn)] text-white shadow-lg shadow-black/15' : 'text-[var(--muted)] hover:bg-[var(--sunken)] hover:text-[var(--fg)]'}`}>
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
        <div className="rounded-3xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/15 to-[var(--sunken)] p-4">
          <GraduationCap className="h-6 w-6 text-[var(--status-emerald)]" aria-hidden="true" />
          <p className="mt-2 font-display text-base font-extrabold tracking-[-0.03em] text-[var(--fg)]">100% Free for Students</p>
          <p className="mt-1 text-xs text-[var(--muted)]">Free for Grade 11–12 &amp; university teams — just verify with your Student ID.</p>
        </div>
      </aside>

      <div className="min-w-0 pb-20 lg:pb-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] glass" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <div className="lg:hidden"><Logo showWord={false} size={34} /></div>
            <form onSubmit={handleSearch} role="search" className="relative hidden max-w-[220px] flex-1 sm:block xl:max-w-xs">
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
            {room && activeMember ? (
              <div className="hidden min-w-0 lg:block">
                <RoleSwitcher members={room.members} activeMemberId={activeMember.id} onSelectMember={setActiveMemberId} />
              </div>
            ) : null}
            {fairness ? <span className={`hidden rounded-full px-3 py-1.5 text-xs font-bold tabular-nums md:inline-flex ${fairness.fairnessScore >= 85 ? 'bg-emerald-500/15 text-[var(--status-emerald)]' : fairness.fairnessScore >= 70 ? 'bg-amber-500/15 text-[var(--status-amber)]' : 'bg-rose-500/15 text-[var(--status-rose)]'}`}>Fairness {fairness.fairnessScore}%</span> : null}
            {room ? <span className="hidden rounded-full border border-[var(--border-hairline)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--muted)] 2xl:inline-flex">ROOM {room.roomCode}</span> : null}
            <div ref={menuRef} className="relative">
              <button ref={triggerRef} type="button" onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} aria-label={`Account and profile menu (${displayName})`} className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#111315] to-[#3F6212] text-sm font-bold text-white ring-2 ring-[var(--border-hairline)]">{initials}</button>
              <AnimatePresence>
                {menu ? (
                  <motion.div role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="absolute right-0 top-14 z-50 w-72 rounded-2xl border border-[var(--border-hairline)] bg-[var(--card)] p-2 shadow-2xl">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-bold text-[var(--fg)]">{displayName}</p>
                      <p className="truncate text-xs text-[var(--muted)]">{displaySub}</p>
                      <p className="mt-1 text-xs font-semibold text-[var(--accent-text)]">{displayRole}</p>
                    </div>
                    {room && activeMember ? (
                      <div className="my-1 border-y border-[var(--border-hairline)] py-1.5">
                        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">Switch profile</p>
                        {room.members.map((member) => {
                          const selected = member.id === activeMember.id;
                          return (
                            <button
                              key={member.id}
                              type="button"
                              role="menuitemradio"
                              aria-checked={selected}
                              onClick={() => {
                                setActiveMemberId(member.id);
                                setMenu(false);
                              }}
                              className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-xs font-semibold ${selected ? 'bg-[var(--btn)] text-white' : 'text-[var(--fg)] hover:bg-[var(--sunken)]'}`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                {member.role === 'leader' ? (
                                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                ) : (
                                  <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                )}
                                <span className="truncate">{member.name}</span>
                              </span>
                              <span className={`shrink-0 text-[11px] ${selected ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                                {member.role === 'leader' ? 'Leader' : member.designation}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                    <Link href="/dashboard/settings" role="menuitem" onClick={() => setMenu(false)} className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--sunken)]"><Settings className="h-4 w-4" aria-hidden="true" />Settings</Link>
                    <button type="button" role="menuitem" onClick={() => setPrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })} className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--sunken)]">{prefs.theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}{prefs.theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
                    <button type="button" role="menuitem" onClick={signOut} className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-[var(--status-rose)] hover:bg-[var(--sunken)]"><LogOut className="h-4 w-4" aria-hidden="true" />Sign out</button>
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
