'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, Send } from 'lucide-react';
import SuccessBurst from '@/components/ui/SuccessBurst';
import SectionAura from '@/components/landing/SectionAura';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'error' | 'sending' | 'done'>('idle');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState('error');
      return;
    }
    setState('sending');
    window.setTimeout(() => {
      try {
        const list = JSON.parse(window.localStorage.getItem('equiqueue-newsletter') ?? '[]') as string[];
        if (!list.includes(email.trim())) list.push(email.trim());
        window.localStorage.setItem('equiqueue-newsletter', JSON.stringify(list));
      } catch {
        /* storage blocked: still show demo success */
      }
      setState('done');
    }, 800);
  };

  return (
    <section aria-labelledby="news-heading" className="px-4 pb-20 sm:px-6">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-[var(--border-hairline)] bg-[var(--card)] p-6 sm:p-12">
        <SectionAura variant="violet" className="z-0" />
        <div className="relative z-10 grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 id="news-heading" className="font-display text-3xl font-extrabold tracking-[-0.045em] text-[var(--fg)] sm:text-4xl">Get product updates</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">New features and releases, once or twice a month. Demo build: nothing is actually sent.</p>
          </div>
          <div className="min-h-[7rem]">
            <AnimatePresence mode="wait" initial={false}>
              {state === 'done' ? (
                <motion.div key="done" role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
                  <SuccessBurst size={64} />
                  <div>
                    <p className="font-bold text-[var(--fg)]">You&rsquo;re on the list!</p>
                    <p className="text-sm text-[var(--muted)]">Saved in this browser only. No mailing service is connected.</p>
                    <button type="button" onClick={() => { setEmail(''); setState('idle'); }} className="mt-1 text-xs font-semibold text-[var(--accent-text)] underline">Use another email</button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className={`flex flex-col gap-2 sm:flex-row ${state === 'error' ? 'animate-shake' : ''}`}>
                    <label htmlFor="news-email" className="sr-only">Email address</label>
                    <input id="news-email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle'); }} placeholder="user@example.com" aria-invalid={state === 'error'} aria-describedby={state === 'error' ? 'news-err' : undefined} className={`h-12 min-w-0 flex-1 rounded-full border bg-[var(--sunken)] px-5 text-base text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none ${state === 'error' ? 'border-[var(--semantic-rose)]' : 'border-[var(--border-hairline)] focus:border-[var(--accent)]'}`} />
                    <button type="submit" disabled={state === 'sending'} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-6 text-sm font-semibold text-white hover:bg-[var(--btn-hover)] disabled:opacity-70">
                      {state === 'sending' ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Subscribing…</> : <>Subscribe <Send className="h-4 w-4" aria-hidden="true" /></>}
                    </button>
                  </div>
                  {state === 'error' ? <p id="news-err" role="alert" className="mt-2 pl-2 text-sm font-semibold text-[#FDA4AF]">Enter a valid email address, like user@example.com.</p> : null}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
