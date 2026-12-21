'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Crown, GraduationCap, Minus, Rocket, Sparkles, X } from 'lucide-react';
import { PLANS, updateUser, useUser } from '@/lib/session';
import SuccessBurst from '@/components/ui/SuccessBurst';

type PlanId = (typeof PLANS)[number]['id'];

const COMPARE: { label: string; values: [string, string, string] }[] = [
  { label: 'Project rooms', values: ['1', '10', 'Unlimited'] },
  { label: 'Members per room', values: ['4', '12', 'Unlimited'] },
  { label: 'AI rebalances', values: ['3 / month', 'Unlimited', 'Unlimited'] },
  { label: 'Voice onboarding', values: ['no', 'yes', 'yes'] },
  { label: 'Verified MVP leaderboard', values: ['no', 'yes', 'yes'] },
  { label: 'Project files & sync', values: ['1 GB', '25 GB', '250 GB'] },
  { label: 'Project notes & exports', values: ['no', 'yes', 'yes'] },
  { label: 'Cross-team analytics', values: ['no', 'no', 'yes'] },
  { label: 'Audit log & data history', values: ['no', 'no', 'yes'] },
  { label: 'Support', values: ['Community', 'Email', 'Priority'] },
];

function Cell({ v }: { v: string }) {
  if (v === 'yes') return <Check className="mx-auto h-4 w-4 text-emerald-400" aria-label="Included" />;
  if (v === 'no') return <Minus className="mx-auto h-4 w-4 text-[var(--muted)]/60" aria-label="Not included" />;
  return <span className="text-sm font-semibold text-[var(--fg)]">{v}</span>;
}

export default function PricingView({ embedded = false }: { embedded?: boolean }) {
  const [annual, setAnnual] = useState(true);
  const [target, setTarget] = useState<PlanId | null>(null);
  const [stage, setStage] = useState<'confirm' | 'processing' | 'done'>('confirm');
  const user = useUser();
  const router = useRouter();
  const current = user?.plan ?? null;
  const plan = PLANS.find((p) => p.id === target);

  const choose = (id: PlanId) => {
    if (id === 'free') {
      if (!user) router.push('/login?mode=signup');
      else updateUser({ plan: 'free' });
      return;
    }
    if (!user) {
      router.push('/login?mode=signup');
      return;
    }
    setStage('confirm');
    setTarget(id);
  };

  const pay = () => {
    setStage('processing');
    window.setTimeout(() => {
      if (target) updateUser({ plan: target });
      setStage('done');
    }, 1100);
  };

  return (
    <div className={embedded ? '' : 'mx-auto max-w-6xl px-4 pb-20 sm:px-6'}>
      <section
        aria-label="Free student access"
        className="mb-8 rounded-3xl border border-emerald-400/35 bg-gradient-to-r from-emerald-500/15 via-[var(--card)] to-[var(--accent-soft)] p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  Student Access
                </span>
                <span className="text-xs font-medium text-[var(--muted)]">
                  Grade 11–12 &amp; University
                </span>
              </div>
              <h2 className="mt-1.5 font-display text-xl font-extrabold tracking-[-0.03em] text-[var(--fg)] sm:text-2xl">
                100% Free for Students (Show Your Student ID)
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
                EquiTask is completely free for Grade 11–12 and university students upon showing a valid student ID — giving every student team full capacity balancing without paywalled tools or credit cards.
              </p>
            </div>
          </div>
          <div className="shrink-0 sm:text-right">
            <span className="inline-flex min-h-[40px] items-center rounded-full border border-emerald-400/40 bg-emerald-400/15 px-4 text-sm font-bold text-emerald-300">
              $0 / forever with Student ID
            </span>
          </div>
        </div>
      </section>

      <div className="flex justify-center">
        <div role="group" aria-label="Billing period" className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--card)] p-1">
          {[{ k: false, l: 'Monthly' }, { k: true, l: 'Annual' }].map((o) => (
            <button key={o.l} type="button" aria-pressed={annual === o.k} onClick={() => setAnnual(o.k)} className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold ${annual === o.k ? 'bg-[var(--btn)] text-white' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}>
              {o.l}
              {o.k ? <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300">-20%</span> : null}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {PLANS.map((p) => {
          const price = annual ? p.annual : p.monthly;
          const isCurrent = current === p.id;
          return (
            <motion.article key={p.id} whileHover={{ y: -4 }} className={`relative flex flex-col rounded-3xl border p-6 ${p.popular ? 'border-[var(--accent)] bg-[var(--card)] shadow-xl shadow-indigo-900/30' : 'border-[var(--border-hairline)] bg-[var(--card)]'}`}>
              {p.popular ? <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-[var(--btn)] px-3 py-1 text-xs font-bold text-white"><Sparkles className="h-3 w-3" aria-hidden="true" /> Most popular</span> : null}
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-text)]">{p.id === 'free' ? <Rocket className="h-5 w-5" aria-hidden="true" /> : <Crown className="h-5 w-5" aria-hidden="true" />}</span>
                <div><h3 className="font-display text-xl font-extrabold tracking-[-0.03em] text-[var(--fg)]">{p.name}</h3></div>
              </div>
              <p className="mt-3 min-h-[2.5rem] text-sm text-[var(--muted)]">{p.tagline}</p>
              <p className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-5xl font-extrabold tracking-[-0.05em] text-[var(--fg)]">{price === 0 ? 'Free' : `$${price}`}</span>
                {price > 0 ? <span className="text-sm text-[var(--muted)]">/ user / month{annual ? ', billed annually' : ''}</span> : <span className="text-sm text-[var(--muted)]">forever</span>}
              </p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {p.features.map((f) => (<li key={f} className="flex items-start gap-2.5 text-sm text-[var(--fg)]"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />{f}</li>))}
                {p.limits.map((f) => (<li key={f} className="flex items-start gap-2.5 text-sm text-[var(--muted)]"><Minus className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{f}</li>))}
              </ul>
              {isCurrent ? (
                <p className="mt-6 flex min-h-[48px] items-center justify-center rounded-full border border-[var(--border-hairline)] text-sm font-semibold text-[var(--muted)]">Current plan</p>
              ) : (
                <button type="button" onClick={() => choose(p.id)} className={`mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full px-5 text-sm font-semibold ${p.popular ? 'bg-[var(--btn)] text-white hover:bg-[var(--btn-hover)]' : 'border border-[var(--accent)] text-[var(--accent-text)] hover:bg-[var(--accent-soft)]'}`}>{p.id === 'free' && current ? 'Switch to Free' : p.cta}</button>
              )}
            </motion.article>
          );
        })}
      </div>

      <h3 className="mt-16 text-center font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--fg)]">Compare plans</h3>
      <div className="mt-6 overflow-x-auto rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)]">
        <table className="w-full min-w-[560px] text-left">
          <caption className="sr-only">Feature comparison between plans</caption>
          <thead><tr className="border-b border-[var(--border-hairline)]">
            <th scope="col" className="px-5 py-4 text-sm font-semibold text-[var(--muted)]">Feature</th>
            {PLANS.map((p) => <th key={p.id} scope="col" className="px-3 py-4 text-center text-sm font-bold text-[var(--fg)]">{p.name === 'Try for Free' ? 'Free' : p.name}</th>)}
          </tr></thead>
          <tbody>
            {COMPARE.map((r) => (
              <tr key={r.label} className="border-b border-[var(--border-hairline)] last:border-0">
                <th scope="row" className="px-5 py-3.5 text-sm font-medium text-[var(--fg)]">{r.label}</th>
                {r.values.map((v, i) => <td key={i} className="px-3 py-3.5 text-center"><Cell v={v} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!embedded ? <p className="mt-4 text-center text-xs text-[var(--muted)]">No real payments are taken. This is a demo checkout. See <Link href="/terms" className="underline">Terms</Link>.</p> : null}

      <AnimatePresence>
        {target && plan ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label={`Upgrade to ${plan.name}`} onClick={(e) => { if (e.target === e.currentTarget) setTarget(null); }}>
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} className="relative w-full max-w-md rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-6 text-center shadow-2xl">
              <button type="button" onClick={() => setTarget(null)} aria-label="Close" className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--sunken)]"><X className="h-5 w-5" aria-hidden="true" /></button>
              {stage === 'done' ? (
                <div role="status" className="py-4">
                  <SuccessBurst />
                  <h3 className="mt-4 font-display text-2xl font-extrabold text-[var(--fg)]">You&rsquo;re on {plan.name}</h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">Demo upgrade complete. No payment was taken.</p>
                  <button type="button" onClick={() => { setTarget(null); if (!embedded) router.push('/dashboard'); }} className="mt-5 inline-flex min-h-[48px] items-center rounded-full bg-[var(--btn)] px-7 text-sm font-semibold text-white">{embedded ? 'Done' : 'Go to dashboard'}</button>
                </div>
              ) : (
                <>
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)]"><Crown className="h-6 w-6" aria-hidden="true" /></span>
                  <h3 className="mt-4 font-display text-2xl font-extrabold text-[var(--fg)]">Upgrade to {plan.name}</h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">${annual ? plan.annual : plan.monthly} per user / month{annual ? ', billed annually' : ''}. Demo checkout: no card needed.</p>
                  <button type="button" onClick={pay} disabled={stage === 'processing'} className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[var(--btn)] text-sm font-semibold text-white hover:bg-[var(--btn-hover)] disabled:opacity-70">{stage === 'processing' ? 'Processing…' : `Confirm ${plan.name}`}</button>
                </>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
