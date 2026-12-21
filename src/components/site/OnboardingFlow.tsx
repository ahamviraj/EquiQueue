'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Globe2, Loader2, Users } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import SuccessBurst from '@/components/ui/SuccessBurst';
import { DEMO_PROFILE, updateUser, useUser } from '@/lib/session';
import { useRoom } from '@/lib/useRoom';

const GENDERS = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];
const DISCOVERY = ['A friend or classmate', 'Search engine', 'Social media', 'Teacher or school', 'Other'];
const OCCUPATIONS = ['Student · Team leader', 'Student', 'Teacher or mentor', 'Freelancer', 'Working professional'];
const base = 'mt-1.5 h-12 w-full rounded-xl border bg-[var(--card)] px-4 text-base text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none';
const ok = 'border-[var(--border-hairline)] focus:border-[var(--accent)]';
const bad = 'border-[var(--semantic-rose)]';

interface Form {
  firstName: string; lastName: string; age: string; gender: string; occupation: string; discovery: string;
  title: string; brief: string; deadline: string;
}

export default function OnboardingFlow() {
  const router = useRouter();
  const user = useUser();
  const { createProject, resetDemo } = useRoom();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [f, setF] = useState<Form>({
    ...DEMO_PROFILE,
    title: 'CampusPulse: Study Space & Lab Finder',
    brief: 'A lightweight web app helping student study groups discover quiet rooms, live seat availability and peer review sessions.',
    deadline: '2026-12-23',
  });

  useEffect(() => {
    if (user === null) router.replace('/login');
    else if (user?.onboarded) router.replace('/dashboard');
  }, [user, router]);

  const set = (k: keyof Form, v: string) => { setF((p) => ({ ...p, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined })); };

  const validate = (s: number) => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (s === 1) {
      if (!f.firstName.trim()) e.firstName = 'Please enter your first name.';
      if (!f.lastName.trim()) e.lastName = 'Please enter your last name.';
      const age = Number(f.age);
      if (!f.age || Number.isNaN(age) || age < 10 || age > 100) e.age = 'Enter an age between 10 and 100.';
      if (!f.occupation) e.occupation = 'Tell us what you do.';
    }
    if (s === 2) {
      if (f.title.trim().length < 3) e.title = 'Give your project a name.';
      if (f.brief.trim().length < 10) e.brief = 'Add a short brief (10+ characters).';
      if (!f.deadline) e.deadline = 'Pick a deadline.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate(step)) setStep((s) => s + 1); };

  const finish = () => {
    setBusy(true);
    window.setTimeout(() => {
      if (user?.isDemo && f.title === 'CampusPulse: Study Space & Lab Finder') resetDemo();
      else createProject({ title: f.title.trim(), brief: f.brief.trim(), deadline: f.deadline, leaderName: `${f.firstName} ${f.lastName}`.trim() });
      updateUser({ firstName: f.firstName.trim(), lastName: f.lastName.trim(), age: f.age, gender: f.gender, occupation: f.occupation, discovery: f.discovery, onboarded: true });
      setBusy(false);
      setDone(true);
      window.setTimeout(() => router.push('/dashboard'), 1500);
    }, 1200);
  };

  const err = (k: keyof Form) => errors[k] ? <p role="alert" className="mt-1 text-sm font-semibold text-[#FDA4AF]">{errors[k]}</p> : null;
  const heading = step === 1 ? <>👋 Hi{f.firstName ? `, ${f.firstName}` : ''}! What&rsquo;s your origin story?</> : step === 2 ? <>Tell us about your first project</> : <>Ready to launch?</>;

  if (user === undefined || user === null || user.onboarded) return <div className="grid min-h-dvh place-items-center text-[var(--muted)]"><Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" /></div>;

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <section className="flex flex-col bg-[var(--card)] px-5 py-6 sm:px-12 lg:px-16" style={{ paddingTop: 'max(1.5rem, env(safe-area-inset-top))' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {step > 1 && !done ? <button type="button" onClick={() => setStep((s) => s - 1)} aria-label="Back" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[var(--sunken)]"><ArrowLeft className="h-5 w-5" aria-hidden="true" /></button> : null}
            <Logo />
          </div>
          <button type="button" onClick={() => router.push('/')} className="text-sm font-semibold text-[var(--muted)] hover:text-[var(--fg)]">Exit</button>
        </div>
        <div className="mt-6 h-1 overflow-hidden rounded-full bg-[var(--track)]" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step} aria-label="Onboarding progress">
          <motion.div className="h-full rounded-full bg-[var(--accent)]" animate={{ width: `${(step / 3) * 100}%` }} transition={{ duration: 0.4 }} />
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {done ? (
            <div role="status" className="text-center"><SuccessBurst /><h1 className="mt-5 font-display text-3xl font-extrabold text-[var(--fg)]">You&rsquo;re all set!</h1><p className="mt-2 text-[var(--muted)]">Opening your dashboard…</p></div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
                <p className="text-sm font-semibold text-[var(--muted)]">Step {step} of 3</p>
                <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[var(--fg)] sm:text-4xl">{heading}</h1>
                {user.isDemo ? <p className="mt-2 text-xs text-[var(--accent-text)]">Demo values are pre-filled. Edit anything, or just continue.</p> : null}

                {step === 1 ? (
                  <div className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-semibold text-[var(--fg)]">First name<input value={f.firstName} onChange={(e) => set('firstName', e.target.value)} autoComplete="given-name" aria-invalid={Boolean(errors.firstName)} className={`${base} ${errors.firstName ? bad : ok}`} />{err('firstName')}</label>
                      <label className="block text-sm font-semibold text-[var(--fg)]">Last name<input value={f.lastName} onChange={(e) => set('lastName', e.target.value)} autoComplete="family-name" aria-invalid={Boolean(errors.lastName)} className={`${base} ${errors.lastName ? bad : ok}`} />{err('lastName')}</label>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-[110px_1fr]">
                      <label className="block text-sm font-semibold text-[var(--fg)]">Age<input value={f.age} onChange={(e) => set('age', e.target.value.replace(/\D/g, '').slice(0, 3))} inputMode="numeric" aria-invalid={Boolean(errors.age)} className={`${base} ${errors.age ? bad : ok}`} />{err('age')}</label>
                      <label className="block text-sm font-semibold text-[var(--fg)]">Gender<select value={f.gender} onChange={(e) => set('gender', e.target.value)} className={`${base} ${ok}`}>{GENDERS.map((g) => <option key={g}>{g}</option>)}</select></label>
                    </div>
                    <label className="block text-sm font-semibold text-[var(--fg)]">What do you do?<input list="occupations" value={f.occupation} onChange={(e) => set('occupation', e.target.value)} aria-invalid={Boolean(errors.occupation)} className={`${base} ${errors.occupation ? bad : ok}`} /><datalist id="occupations">{OCCUPATIONS.map((o) => <option key={o} value={o} />)}</datalist>{err('occupation')}</label>
                    <label className="block text-sm font-semibold text-[var(--fg)]">How did you discover us?<select value={f.discovery} onChange={(e) => set('discovery', e.target.value)} className={`${base} ${ok}`}>{DISCOVERY.map((g) => <option key={g}>{g}</option>)}</select></label>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="mt-6 space-y-4">
                    <label className="block text-sm font-semibold text-[var(--fg)]">Project name<input value={f.title} onChange={(e) => set('title', e.target.value)} aria-invalid={Boolean(errors.title)} className={`${base} ${errors.title ? bad : ok}`} />{err('title')}</label>
                    <label className="block text-sm font-semibold text-[var(--fg)]">Short brief<textarea rows={4} value={f.brief} onChange={(e) => set('brief', e.target.value)} aria-invalid={Boolean(errors.brief)} className={`${base} h-auto py-3 ${errors.brief ? bad : ok}`} />{err('brief')}</label>
                    <label className="block text-sm font-semibold text-[var(--fg)]">Deadline<input type="date" value={f.deadline} onChange={(e) => set('deadline', e.target.value)} aria-invalid={Boolean(errors.deadline)} className={`${base} ${errors.deadline ? bad : ok}`} />{err('deadline')}</label>
                  </div>
                ) : null}

                {step === 3 ? (
                  <div className="mt-6 space-y-3">
                    <dl className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] text-sm">
                      {[['Name', `${f.firstName} ${f.lastName}`], ['Age · Gender', `${f.age} · ${f.gender}`], ['Occupation', f.occupation], ['Found us via', f.discovery], ['Project', f.title], ['Deadline', f.deadline]].map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-4 px-4 py-3"><dt className="text-[var(--muted)]">{k}</dt><dd className="text-right font-semibold text-[var(--fg)]">{v}</dd></div>
                      ))}
                    </dl>
                    <p className="flex items-start gap-2 text-xs text-[var(--muted)]"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />Your team uses sample members and tasks. Nothing leaves this browser.</p>
                  </div>
                ) : null}

                <div className="mt-8 flex justify-end">
                  {step < 3 ? (
                    <button type="button" onClick={next} className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[var(--btn)] px-8 text-base font-semibold text-white shadow-lg shadow-indigo-900/40 hover:bg-[var(--btn-hover)]">Continue <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                  ) : (
                    <button type="button" onClick={finish} disabled={busy} className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[var(--btn)] px-8 text-base font-semibold text-white shadow-lg shadow-indigo-900/40 hover:bg-[var(--btn-hover)] disabled:opacity-70">{busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Building your plan…</> : <>Launch my workspace <ArrowRight className="h-4 w-4" aria-hidden="true" /></>}</button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      <aside aria-hidden="true" className="relative hidden overflow-hidden bg-[var(--panel)] lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.45),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(124,58,237,0.4),transparent_45%)]" />
        <div className="bg-dark-grid absolute inset-0 opacity-60" />
        <div className="relative flex h-full flex-col justify-center gap-6 p-16 text-white">
          <h2 className="max-w-sm font-display text-4xl font-extrabold leading-tight tracking-[-0.04em]">Take your team to the next level</h2>
          {[{ i: Users, t: '12,480+ teams', d: 'Sample figure: demo content, not real usage.' }, { i: Globe2, t: 'Rooms in 40 regions', d: 'Illustrative only.' }].map(({ i: I, t, d }, k) => (
            <motion.div key={t} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + k * 0.2 }} className="max-w-sm rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur" style={{ marginLeft: k * 40 }}>
              <I className="h-5 w-5 text-indigo-300" /><p className="mt-3 text-xl font-bold">{t}</p><p className="mt-1 text-sm text-white/60">{d}</p>
            </motion.div>
          ))}
        </div>
      </aside>
    </div>
  );
}
