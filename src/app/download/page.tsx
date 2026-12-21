import type { Metadata } from 'next';
import PageShell, { PageHeader } from '@/components/site/PageShell';
import Downloads from '@/components/landing/Downloads';

export const metadata: Metadata = { title: 'Download' };

export default function DownloadPage() {
  return (
    <PageShell>
      <PageHeader title="Get EquiTask on every device" intro="Demo page: the buttons below are placeholders and do not download anything." />
      <div className="mx-auto max-w-5xl px-4 pb-24 sm:px-6"><Downloads /></div>
    </PageShell>
  );
}
