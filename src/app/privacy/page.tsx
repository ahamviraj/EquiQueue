import type { Metadata } from 'next';
import PageShell, { PageHeader } from '@/components/site/PageShell';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function Page() {
  return (
    <PageShell>
      <PageHeader title="Privacy Policy" intro="Last updated 21 Dec 2026" />
      <article className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">What we store</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">Rooms, tasks, notes, chat and scores live in your browser (localStorage) and sync between tabs on your device. They are not sent to a server we operate.</p>
        </section>
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">Demo accounts</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">Sign-up and the demo login are simulated. The profile details you enter (name, age, occupation and how you found us) stay in this browser. Sample users and credentials shown on the site are fictional.</p>
        </section>
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">AI features</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">When you use AI rebalancing or voice onboarding, the text you enter may be sent to an AI model API to produce a plan. Do not enter sensitive personal data. If the API is unavailable, a local fallback runs instead.</p>
        </section>
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">Cookies and preferences</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">Strictly necessary storage keeps the app working. With your consent we also remember language, theme and accessibility settings. We use no analytics or advertising trackers.</p>
        </section>
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">Your choices</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">Change cookie choices any time from the cookie banner, or clear site data in your browser to remove everything. Signing out removes the demo session.</p>
        </section>
        <p className="mt-10 rounded-2xl border border-[var(--border-hairline)] bg-[var(--card)] p-4 text-xs text-[var(--muted)]">This is a plain-language demo policy, not legal advice.</p>
      </article>
    </PageShell>
  );
}
