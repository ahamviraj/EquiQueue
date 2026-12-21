'use client';

import { MessageSquarePlus, Handshake } from 'lucide-react';
import { useT } from '@/components/chrome/useT';
import Reveal from '@/components/chrome/Reveal';

/**
 * Only add REAL, verifiable entries here (with the person's permission).
 * Empty arrays render clearly labelled placeholder slots, never invented quotes.
 */
interface Testimonial { quote: string; name: string; role: string; sourceUrl?: string }
interface Partner { name: string; note: string; url?: string }

const TESTIMONIALS: Testimonial[] = [];
const PARTNERS: Partner[] = [{ name: 'ATLAS Hackathon 2026', note: 'Built for track MG4 · Management' }];

const REPO = 'https://github.com/ahamviraj/EquiQueue';

export default function SocialProof() {
  const t = useT();
  const slots = TESTIMONIALS.length ? TESTIMONIALS : null;

  return (
    <section id="partners" aria-labelledby="proof-heading" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#52525B]">Trust</p>
        <h2 id="proof-heading" className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-[#111315] sm:text-5xl">
          {t('proof.title')}
        </h2>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {slots
          ? slots.map((r) => (
              <Reveal key={r.name} className="rounded-3xl border border-[var(--border-hairline)] bg-white p-6">
                <p className="text-base leading-relaxed text-[#111315]">“{r.quote}”</p>
                <p className="mt-5 text-sm font-semibold text-[#111315]">{r.name}</p>
                <p className="text-xs text-[#52525B]">{r.role}</p>
                {r.sourceUrl ? <a href={r.sourceUrl} className="mt-2 inline-block text-xs font-semibold underline">Source</a> : null}
              </Reveal>
            ))
          : [0, 1, 2].map((i) => (
              <Reveal key={i} delay={i * 0.08} className="flex flex-col justify-between rounded-3xl border border-dashed border-[#111315]/25 bg-white/60 p-6">
                <div>
                  <span className="rounded-full bg-[#F7F6F2] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#52525B]">Placeholder</span>
                  <p className="mt-4 text-sm leading-relaxed text-[#52525B]">
                    Reviews appear here once real users share them. We don&rsquo;t publish invented quotes.
                  </p>
                </div>
                {i === 0 ? (
                  <a href={`${REPO}/issues/new`} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#111315] underline underline-offset-4">
                    <MessageSquarePlus className="h-4 w-4" aria-hidden="true" /> Share your feedback
                  </a>
                ) : null}
              </Reveal>
            ))}
      </div>

      <div className="mt-10 rounded-3xl border border-[var(--border-hairline)] bg-white p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#52525B]">Collaborators &amp; partners</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PARTNERS.map((p) => (
            <div data-keep key={p.name} className="rounded-2xl bg-[#111315] p-4 text-white">
              <p className="font-display text-lg font-extrabold tracking-[-0.03em]">{p.name}</p>
              <p className="mt-1 text-xs text-white/60">{p.note}</p>
            </div>
          ))}
          <a href="#enterprise" className="flex items-center gap-3 rounded-2xl border border-dashed border-[#111315]/25 p-4 text-sm font-semibold text-[#111315] hover:border-[#111315]">
            <Handshake className="h-5 w-5" aria-hidden="true" /> Become a partner
          </a>
        </div>
      </div>
    </section>
  );
}
