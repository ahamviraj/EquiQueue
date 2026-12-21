import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell, { PageHeader } from '@/components/site/PageShell';
import FeatureGrid from '@/components/landing/FeatureGrid';

export const metadata: Metadata = { title: 'Features' };

export default function FeaturesPage() {
  return (
    <PageShell>
      <PageHeader title="Everything a team needs to stay fair" intro="EquiQueue plans the work, watches capacity, and rebalances when someone gets stuck." />
      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6"><FeatureGrid /></div>
      <section className="mx-auto max-w-3xl px-4 pb-24 text-center sm:px-6">
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--fg)] sm:text-3xl">See it with sample data</h2>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/login" className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--btn)] px-7 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]">Try the demo</Link>
          <Link href="/pricing" className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[var(--border-hairline)] px-7 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--sunken)]">Compare plans</Link>
        </div>
      </section>
    </PageShell>
  );
}
