import type { Metadata } from 'next';
import PageShell, { PageHeader } from '@/components/site/PageShell';
import PricingView from '@/components/site/PricingView';
import Faq from '@/components/landing/Faq';

export const metadata: Metadata = { title: 'Pricing & Plans' };

export default function PricingPage() {
  return (
    <PageShell>
      <PageHeader title="Plans that grow with your team" intro="Start free. Upgrade when you need more rooms, members and AI rebalances. Prices are demo placeholders." />
      <PricingView />
      <Faq />
    </PageShell>
  );
}
