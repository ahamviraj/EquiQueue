'use client';

import { useState } from 'react';
import { Check, Send } from 'lucide-react';
import { useT } from '@/components/chrome/useT';
import Reveal from '@/components/chrome/Reveal';

export default function Newsletter() {
  const t = useT();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState('error');
      return;
    }
    try {
      const list = JSON.parse(window.localStorage.getItem('equiqueue-newsletter') ?? '[]') as string[];
      if (!list.includes(email.trim())) list.push(email.trim());
      window.localStorage.setItem('equiqueue-newsletter', JSON.stringify(list));
    } catch {
      /* ignore */
    }
    setState('done');
  };

  return (
    <section aria-labelledby="news-heading" className="px-4 pb-24 sm:px-6">
      <Reveal className="mx-auto max-w-6xl">
      <div data-keep className="flex flex-col gap-6 rounded-[2rem] bg-[#D4F25A] p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-md">
          <h2 id="news-heading" className="font-display text-3xl font-extrabold tracking-[-0.045em] text-[#111315] sm:text-4xl">{t('news.title')}</h2>
          <p className="mt-2 text-sm text-[#111315]/70">New features and releases. No spam, unsubscribe any time.</p>
        </div>
        <div className="w-full max-w-md">
          {state === 'done' ? (
            <p role="status" className="flex items-start gap-2 rounded-2xl bg-white/70 p-4 text-sm font-semibold text-[#111315]">
              <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Thanks! Demo build: your email is saved in this browser only, since no mailing service is connected yet.</span>
            </p>
          ) : (
            <form onSubmit={submit} noValidate className="flex gap-2">
              <label htmlFor="news-email" className="sr-only">Email address</label>
              <input id="news-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle'); }} placeholder="you@school.edu" aria-invalid={state === 'error'} className="h-12 min-w-0 flex-1 rounded-full border border-[#111315]/20 bg-white px-5 text-sm text-[#111315] placeholder:text-[#52525B] focus:border-[#111315] focus:outline-none" />
              <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#111315] px-5 text-sm font-semibold text-white hover:bg-[#2B2F33]">
                {t('news.cta')} <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          )}
          {state === 'error' ? <p role="alert" className="mt-2 text-xs font-semibold text-[#9F1239]">Enter a valid email address.</p> : null}
        </div>
      </div>
      </Reveal>
    </section>
  );
}
