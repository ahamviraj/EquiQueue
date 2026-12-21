import type { Metadata } from 'next';
import PageShell, { PageHeader } from '@/components/site/PageShell';
import Downloads from '@/components/landing/Downloads';

export const metadata: Metadata = { title: 'Download' };

export default function DownloadPage() {
  return (
    <PageShell>
      <PageHeader title="Get EquiQueue on every device" intro="Native desktop & mobile builds are coming soon — use EquiQueue live in your browser right now." />
      <div className="mx-auto max-w-5xl px-4 pb-24 sm:px-6"><Downloads /></div>
    </PageShell>
  );
}
