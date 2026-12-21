'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, KeyRound, Loader2, Play } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { DEMO_CREDENTIALS, DEMO_PROFILE, demoLogin, saveUser, type DemoUser } from '@/lib/session';

const ACCOUNTS_KEY = 'equitask-accounts';
type Account = { email: string; password: string };

function readAccounts(): Account[] {
  try { return JSON.parse(window.localStorage.getItem(ACCOUNTS_KEY) ?? '[]') as Account[]; } catch { return []; }
}

const input = 'h-12 w-full rounded-xl border bg-[var(--sunken)] px-4 text-base text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none';

export default function LoginView() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<'signin' | 'signup'>(params.get('mode') === 'signup' ? 'signup' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const goDemo = () => {
    setBusy(true);
    const u = demoLogin();
    saveUser({ ...u, onboarded: true });
    window.setTimeout(() => router.push('/dashboard'), 350);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a valid email address, like user@example.com.');
    if (password.length < 8 && !(email.trim() === DEMO_CREDENTIALS.email)) return setError('Password must be at least 8 characters.');
    const mail = email.trim().toLowerCase();
    setBusy(true);
    window.setTimeout(() => {
      const accounts = readAccounts();
      if (mode === 'signup') {
        if (accounts.some((a) => a.email === mail)) { setBusy(false); return setError('An account with this email already exists here. Try signing in.'); }
        try { window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, { email: mail, password }])); } catch { /* ignore */ }
        const user: DemoUser = { ...DEMO_PROFILE, firstName: '', lastName: '', email: mail, plan: 'free', onboarded: false, isDemo: false };
        saveUser(user);
        router.push('/onboarding');
        return;
      }
      if (mail === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password) return goDemo();
      const acct = accounts.find((a) => a.email === mail);
      if (!acct || acct.password !== password) { setBusy(false); return setError('Email or password is incorrect. Use the demo login on the right, or create an account.'); }
      saveUser({ ...DEMO_PROFILE, email: mail, plan: 'free', onboarded: true, isDemo: false });
      router.push('/dashboard');
    }, 600);
  };

  const fillDemo = () => { setMode('signin'); setEmail(DEMO_CREDENTIALS.email); setPassword(DEMO_CREDENTIALS.password); setError(''); };

  return (
    <div className="mx-auto grid min-h-dvh max-w-5xl items-center gap-8 px-4 py-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-6 shadow-2xl shadow-indigo-950/30 sm:p-9">
        <Logo />
        <div role="tablist" aria-label="Sign in or create account" className="mt-7 grid grid-cols-2 rounded-full bg-[var(--sunken)] p-1">
          {(['signin', 'signup'] as const).map((m) => (
            <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => { setMode(m); setError(''); }} className={`min-h-[44px] rounded-full text-sm font-semibold ${mode === m ? 'bg-[var(--btn)] text-white' : 'text-[var(--muted)]'}`}>{m === 'signin' ? 'Sign in' : 'Create account'}</button>
          ))}
        </div>
        <h1 className="mt-6 font-display text-3xl font-extrabold tracking-[-0.04em] text-[var(--fg)]">{mode === 'signin' ? 'Welcome back' : 'Start for free'}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{mode === 'signin' ? 'Sign in to your team workspace.' : 'No card needed. You will set up your profile next.'}</p>
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-[var(--fg)]">Email
            <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com" className={`${input} mt-1.5 ${error ? 'border-[var(--semantic-rose)]' : 'border-[var(--border-hairline)] focus:border-[var(--accent)]'}`} />
          </label>
          <label className="block text-sm font-semibold text-[var(--fg)]">Password
            <span className="relative mt-1.5 block">
              <input type={show ? 'text' : 'password'} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className={`${input} pr-12 ${error ? 'border-[var(--semantic-rose)]' : 'border-[var(--border-hairline)] focus:border-[var(--accent)]'}`} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-lg text-[var(--muted)]">{show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}</button>
            </span>
          </label>
          <AnimatePresence>{error ? <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="animate-shake rounded-xl bg-rose-500/10 px-3 py-2 text-sm font-semibold text-[#FDA4AF]">{error}</motion.p> : null}</AnimatePresence>
          <button type="submit" disabled={busy} className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--btn)] text-base font-semibold text-white hover:bg-[var(--btn-hover)] disabled:opacity-70">
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> One moment…</> : mode === 'signin' ? 'Sign in' : 'Create free account'}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-[var(--muted)]">By continuing you agree to the <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>
      </div>

      <aside aria-label="Demo login" className="rounded-3xl border border-dashed border-[var(--accent)]/60 bg-[var(--accent-soft)] p-6 sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--btn)] px-3 py-1 text-xs font-bold text-white"><KeyRound className="h-3.5 w-3.5" aria-hidden="true" /> Demo login</span>
        <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--fg)]">Just looking around?</h2>
        <p className="mt-1 text-sm text-[var(--accent-soft-fg)]">Use the pre-filled demo account. It&rsquo;s fictional sample data and nothing leaves your browser.</p>
        <dl className="mt-5 space-y-2 rounded-2xl bg-[var(--card)] p-4 font-mono text-sm">
          <div className="flex justify-between gap-3"><dt className="text-[var(--muted)]">Email</dt><dd className="break-all text-right text-[var(--fg)]">{DEMO_CREDENTIALS.email}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-[var(--muted)]">Password</dt><dd className="text-[var(--fg)]">{DEMO_CREDENTIALS.password}</dd></div>
        </dl>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
          <button type="button" onClick={goDemo} disabled={busy} className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-5 text-sm font-semibold text-white hover:bg-[var(--btn-hover)] disabled:opacity-70"><Play className="h-4 w-4" aria-hidden="true" /> Log in as demo</button>
          <button type="button" onClick={fillDemo} className="inline-flex min-h-[50px] flex-1 items-center justify-center rounded-full border border-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-soft)]">Fill the form</button>
        </div>
        <Link href="/" className="mt-6 inline-block text-sm font-semibold text-[var(--accent-text)] underline">&larr; Back to home</Link>
      </aside>
    </div>
  );
}
