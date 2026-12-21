import type { Metadata } from 'next';
import PageShell, { PageHeader } from '@/components/site/PageShell';

export const metadata: Metadata = { title: 'Terms & Conditions' };

export default function Page() {
  return (
    <PageShell>
      <PageHeader title="Terms & Conditions" intro="Last updated 21 Dec 2026" />
      <article className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">Demo product</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">EquiQueue is provided as is, as a demo product. Features, plans, prices and integrations shown are fictional and may change or be removed without notice.</p>
        </section>
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">AI suggestions</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">AI suggestions are advice. The team leader decides what to approve, and you are responsible for your own deadlines and results.</p>
        </section>
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">Acceptable use</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">Do not use EquiQueue to store sensitive data, to harass others, or to try to break the service.</p>
        </section>
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">Plans and billing</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">No real payments are taken. Upgrading a plan in this demo only changes a label stored in your browser.</p>
        </section>
        <p className="mt-10 rounded-2xl border border-[var(--border-hairline)] bg-[var(--card)] p-4 text-xs text-[var(--muted)]">Placeholder terms. Replace with reviewed terms before any real launch.</p>
      </article>
    </PageShell>
  );
}
