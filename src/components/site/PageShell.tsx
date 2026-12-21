import type { ReactNode } from 'react';
import SiteNav from './SiteNav';
import SiteFooter from './SiteFooter';

export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNav />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}

export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className="mx-auto max-w-3xl px-4 pb-8 pt-14 text-center sm:px-6 sm:pt-20">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.045em] text-[var(--fg)] sm:text-6xl">{title}</h1>
      {intro ? <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">{intro}</p> : null}
    </header>
  );
}
