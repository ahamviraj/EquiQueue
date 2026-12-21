import Link from 'next/link';
import PageShell from '@/components/site/PageShell';
import Newsletter from '@/components/site/Newsletter';
import Hero from '@/components/landing/Hero';
import Collaborators from '@/components/landing/Collaborators';
import SystemDiagram from '@/components/landing/SystemDiagram';
import WorldNetwork from '@/components/landing/WorldNetwork';
import Downloads from '@/components/landing/Downloads';
import FeatureGrid from '@/components/landing/FeatureGrid';
import MarqueeStrip from '@/components/landing/MarqueeStrip';
import Faq from '@/components/landing/Faq';
import LandingWorkbench from '@/components/landing/LandingWorkbench';
import DemoTour from '@/components/landing/DemoTour';
import FeatureSteps from '@/components/landing/FeatureSteps';
import SectionAura from '@/components/landing/SectionAura';

export default function LandingPage() {
  return (
    <PageShell>
      <Hero />
      <MarqueeStrip />
      <Collaborators />
      <LandingWorkbench />
      <DemoTour />
      <SystemDiagram />
      <FeatureSteps />
      <section id="features" aria-labelledby="features-heading" className="relative mx-auto max-w-6xl scroll-mt-20 overflow-hidden px-4 py-16 sm:px-6">
        <SectionAura variant="rose" />
        <h2 id="features-heading" className="max-w-2xl font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-[var(--fg)] sm:text-5xl">Every member, every task.</h2>
        <div className="mt-10"><FeatureGrid /></div>
        <div className="mt-8 text-center"><Link href="/features" className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-hairline)] px-6 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--sunken)]">See all features</Link></div>
      </section>
      <WorldNetwork />
      <section aria-labelledby="dl-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] border border-[var(--border-hairline)] bg-[var(--card)] p-6 sm:p-12">
          <SectionAura variant="indigo" className="z-0" />
          <div className="relative z-10">
            <h2 id="dl-heading" className="text-center font-display text-3xl font-extrabold tracking-[-0.045em] text-[var(--fg)] sm:text-5xl">Works on every device</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm text-[var(--muted)]">Available on Web for all today—with desktop and mobile companions on the way.</p>
            <div className="mt-8"><Downloads compact /></div>
          </div>
        </div>
      </section>
      <Faq />
      <Newsletter />
    </PageShell>
  );
}
