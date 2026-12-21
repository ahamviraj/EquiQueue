import Link from 'next/link';
import Logo from '@/components/ui/Logo';
import SectionAura from '@/components/landing/SectionAura';

const COLS = [
  { title: 'Product', links: [['Features', '/features'], ['Pricing & plans', '/pricing'], ['Download', '/download'], ['Live demo', '/login']] },
  { title: 'Legal', links: [['Privacy Policy', '/privacy'], ['Terms & Conditions', '/terms']] },
  { title: 'Account', links: [['Sign in', '/login'], ['Create account', '/login?mode=signup'], ['Dashboard', '/dashboard']] },
] as const;

export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--panel)] text-white">
      <SectionAura variant="indigo" className="z-0 opacity-75" />
      <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">AI workload balancing and focus coaching for teams. Fairer plans, zero overload, one task at a time.</p>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="text-sm font-bold text-white">{c.title}</p>
            <ul className="mt-3 space-y-1">
              {c.links.map(([label, href]) => (
                <li key={label}><Link href={href} className="inline-flex min-h-[36px] items-center text-sm text-white/65 hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="relative z-10 border-t border-white/10 px-4 py-5 text-center text-xs text-white/50 sm:px-6">
        <p>© 2026 EquiQueue. Demo product: companies, downloads, prices and sample users shown here are fictional and not real services.</p>
      </div>
    </footer>
  );
}
