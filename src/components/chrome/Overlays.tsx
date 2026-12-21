'use client';

import { useEffect, useState } from 'react';
import { openOverlay, type OverlayId } from '@/lib/prefs';
import Modal from './Modal';

const P = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{children}</p>;
const H = ({ children }: { children: React.ReactNode }) => <h3 className="mt-5 text-sm font-bold text-[var(--fg)]">{children}</h3>;

export default function Overlays() {
  const [id, setId] = useState<OverlayId | null>(null);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<OverlayId>).detail;
      if (d === 'privacy' || d === 'terms' || d === 'account') setId(d);
    };
    window.addEventListener('equiqueue:overlay', on);
    return () => window.removeEventListener('equiqueue:overlay', on);
  }, []);
  const close = () => setId(null);

  return (
    <>
      <Modal open={id === 'privacy'} title="Privacy Policy" onClose={close} wide>
        <p className="font-mono text-[11px] text-[var(--muted)]">Last updated 20 Dec 2026 ·  build</p>
        <H>What we store</H>
        <P>Rooms, tasks, chat and scores live in your browser (localStorage) and sync between tabs on your device. They are not sent to a server we operate.</P>
        <H>AI features</H>
        <P>When you use voice onboarding or rebalancing, the brief text you enter may be sent to the Gemini API to produce a plan. Don&rsquo;t enter sensitive personal data. If the API is unavailable, a local fallback runs instead.</P>
        <H>Cookies &amp; preferences</H>
        <P>Strictly necessary storage keeps the app working. With your consent we also remember language, theme and accessibility settings. We use no analytics or advertising trackers.</P>
        <H>Your choices</H>
        <P>Change cookie choices any time from <button type="button" className="font-semibold text-[var(--fg)] underline" onClick={() => openOverlay('cookies')}>Cookie Preferences</button>, or clear site data in your browser to remove everything.</P>
        <p className="mt-5 rounded-2xl bg-[var(--sunken)] p-3 text-xs text-[var(--muted)]">This is a plain-language demo policy, not legal advice.</p>
      </Modal>
      <Modal open={id === 'terms'} title="Terms & Conditions" onClose={close} wide>
        <p className="font-mono text-[11px] text-[var(--muted)]">Last updated 20 Dec 2026 ·  build</p>
        <P>EquiQueue is provided as is, as a demo product. AI suggestions are advice, and the team leader decides what to approve.</P>
        <P>Don&rsquo;t use it to store sensitive data or to harass others. Features may change or be removed without notice.</P>
        <p className="mt-5 rounded-2xl bg-[var(--sunken)] p-3 text-xs text-[var(--muted)]">Placeholder terms. Replace with reviewed terms before public launch.</p>
      </Modal>
      <Modal open={id === 'account'} title="My Account" onClose={close}>
        <P>EquiQueue is zero-login: there are no accounts yet. Your rooms are saved in this browser, and anyone with the 6-character code can join.</P>
        <P>Accounts and cloud sync are on the roadmap. Until then, use <strong className="text-[var(--fg)]">Get Started</strong> to open a demo room in one click.</P>
        <button type="button" onClick={close} className="mt-5 w-full rounded-full bg-[var(--btn)] px-4 py-3 text-sm font-semibold text-white">Got it</button>
      </Modal>
    </>
  );
}
