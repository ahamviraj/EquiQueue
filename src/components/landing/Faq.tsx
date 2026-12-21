'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { useT } from '@/components/chrome/useT';
import SectionAura from './SectionAura';

const FAQS = [
  { group: 'Product', q: 'What does EquiQueue do?', a: 'It turns a project brief into effort-weighted tasks, tracks each member’s weekly capacity, flags overload, and proposes one-click rebalances. Each person sees one priority task at a time in Focus Mode.' },
  { group: 'Product', q: 'How is the fairness score calculated?', a: 'Utilization is assigned hours ÷ free hours for each member. The score compares the average and the maximum, so one overloaded member pulls it down. The formulas are in RESEARCH.md in the repo.' },
  { group: 'Features', q: 'Do I need a microphone?', a: 'No. Voice onboarding has a Try Sample Voice Script button and a full manual form. Live voice input uses your browser’s speech API, which works best in Chromium-based browsers.' },
  { group: 'Features', q: 'How do rooms and the 6-character code work?', a: 'A room is saved in your browser and syncs across tabs on that device. Anyone on the same browser profile can join with the code. Cross-device sync needs a server, which is on the roadmap.' },
  { group: 'Pricing', q: 'How much does it cost?', a: 'You can try EquiQueue for free with one project room. Paid plans (Standard and Pro) add more rooms, members, files and AI rebalances. See the Pricing page.' },
  { group: 'Compatibility', q: 'Which devices and browsers work?', a: 'Any modern browser on Windows, macOS, Linux, iOS and Android. There is nothing to install.' },
  { group: 'Support', q: 'Where do I report a problem?', a: 'Use the bug button at the bottom-right of any page to send a report.' },
  { group: 'Privacy', q: 'Where is my data stored?', a: 'In your browser. AI features send only the text you submit to the Gemini API. See the Privacy Policy for details.' },
];

export default function Faq() {
  const t = useT();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" aria-labelledby="faq-heading" className="relative mx-auto max-w-3xl overflow-hidden px-4 py-24 sm:px-6">
      <SectionAura variant="amber" />
      <h2 id="faq-heading" className="text-center font-display text-4xl font-extrabold tracking-[-0.05em] text-[var(--fg)] sm:text-6xl">
        {t('faq.title')}
      </h2>
      <div className="mt-12 divide-y divide-[var(--border-hairline)] rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)]">
        {FAQS.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q}>
              <h3>
                <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
                  <span>
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--muted)]">{f.group}</span>
                    <span className="mt-0.5 block text-base font-semibold text-[var(--fg)]">{f.q}</span>
                  </span>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] transition-all duration-300 ${isOpen ? 'rotate-45 bg-[var(--accent)] text-white' : ''}`}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div id={`faq-${i}`} role="region" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                    <p className="px-6 pb-6 text-sm leading-relaxed text-[var(--muted)]">{f.a}</p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
