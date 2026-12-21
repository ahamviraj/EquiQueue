'use client';

import PricingView from '@/components/site/PricingView';
import { PageTitle } from '@/components/dashboard/parts';
import { useUser } from '@/lib/session';

export default function BillingPage() {
  const user = useUser();
  return (
    <>
      <PageTitle title="Plans & billing" sub={`Current plan: ${user?.plan === 'free' ? 'Free' : user?.plan === 'standard' ? 'Standard' : 'Pro'} · demo checkout, no payment is taken`} />
      <PricingView embedded />
    </>
  );
}
