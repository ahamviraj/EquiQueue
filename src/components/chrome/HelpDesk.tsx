'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bug, Loader2, X } from 'lucide-react';
import { useT } from './useT';
import FloatingPanel from './FloatingPanel';
import SuccessBurst from '@/components/ui/SuccessBurst';

const CATEGORIES = ['Bug / something broke', 'Confusing or hard to use', 'Accessibility issue', 'Feature request', 'Other'];

export default function HelpDesk({ lift = false }: { lift?: boolean }) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const t = useT();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = message.trim();
    if (text.length < 10) {
      setError('Please describe the problem in at least 10 characters.');
      setStatus('error');
      return;
    }
    setError('');
    setStatus('sending');
    window.setTimeout(() => {
      try {
        const list = JSON.parse(window.localStorage.getItem('equitask-reports') ?? '[]') as unknown[];
        list.push({ category, message: text, page: window.location.pathname, at: new Date().toISOString() });
        window.localStorage.setItem('equitask-reports', JSON.stringify(list.slice(-20)));
        setStatus('sent');
      } catch {
        setError('Could not save the report on this device (browser storage is blocked). Please try again.');
        setStatus('error');
      }
    }, 700);
  };

  const reset = () => {
    setStatus('idle');
    setMessage('');
    setError('');
  };

  return (
    <>
      <button
        type="button"
        data-fab
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t('help.title')}
        className={`fixed right-3 z-[70] flex h-12 w-12 items-center justify-center rounded-full bg-[var(--btn)] text-white shadow-xl shadow-indigo-900/40 hover:scale-105 sm:right-4 ${lift ? 'bottom-[4.75rem] lg:bottom-4' : 'bottom-3 sm:bottom-4'}`}
      >
        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Bug className="h-5 w-5" aria-hidden="true" />}
      </button>
      <FloatingPanel open={open} onClose={() => setOpen(false)} label={t('help.title')} side="right" offsetClass="">
        <h2 className="font-display text-lg font-extrabold tracking-[-0.03em] text-[var(--fg)]">Report a bug</h2>
        <AnimatePresence mode="wait" initial={false}>
          {status === 'sent' ? (
            <motion.div key="sent" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="mt-5 text-center" role="status">
              <SuccessBurst />
              <p className="mt-4 text-base font-bold text-[var(--fg)]">Report received. Thank you!</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">Demo build: reports are saved on this device only. No support team receives them.</p>
              <button type="button" onClick={reset} className="mt-4 rounded-full border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--sunken)]">Report another</button>
            </motion.div>
          ) : (
            <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={submit} noValidate className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-[var(--muted)]">
                What&rsquo;s wrong?
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3 py-3 text-sm text-[var(--fg)]">
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="block text-xs font-semibold text-[var(--muted)]">
                Details
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => { setMessage(e.target.value); if (status === 'error') setStatus('idle'); }}
                  aria-invalid={status === 'error'}
                  placeholder="What happened? What did you expect?"
                  className={`mt-1.5 w-full rounded-xl border bg-[var(--sunken)] px-3 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] ${status === 'error' ? 'animate-shake border-[var(--semantic-rose)]' : 'border-[var(--border-hairline)]'}`}
                />
              </label>
              {status === 'error' ? <p role="alert" className="text-xs font-semibold text-[#FDA4AF]">{error}</p> : null}
              <button type="submit" disabled={status === 'sending'} className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--btn-hover)] disabled:opacity-70">
                {status === 'sending' ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…</> : 'Submit report'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </FloatingPanel>
    </>
  );
}
