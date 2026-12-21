import type { ReactNode } from 'react';

/** Fictional demo brands with custom icons. Not real companies or integrations. */
const BRANDS: { name: string; icon: ReactNode }[] = [
  { name: 'GUGLE', icon: (<svg viewBox="0 0 32 32" className="h-7 w-7"><path d="M26 16.5H16.5v-3.8H29c.3 1 .4 2 .4 3.1C29.4 23 23.6 28 16.5 28a12 12 0 1 1 8.3-20.7l-3 2.8A8 8 0 1 0 16.5 24c3.7 0 6.1-1.9 7-4.5h-7z" fill="#4285F4" /><circle cx="25.5" cy="7" r="3" fill="#EA4335" /><circle cx="6" cy="22" r="2.4" fill="#34A853" /><circle cx="7.5" cy="9" r="2.4" fill="#FBBC05" /></svg>) },
  { name: 'Microwshoft', icon: (<svg viewBox="0 0 32 32" className="h-7 w-7"><rect x="4" y="4" width="11" height="11" rx="2" fill="#F25022" /><rect x="17" y="4" width="11" height="11" rx="2" fill="#7FBA00" transform="rotate(8 22.5 9.5)" /><rect x="4" y="17" width="11" height="11" rx="2" fill="#00A4EF" transform="rotate(-8 9.5 22.5)" /><rect x="17" y="17" width="11" height="11" rx="2" fill="#FFB900" /></svg>) },
  { name: 'Appel', icon: (<svg viewBox="0 0 32 32" className="h-7 w-7"><path d="M16 9c-3-2.4-9-.8-9 6 0 5 3.4 11 6.6 11 1.2 0 1.6-.8 2.4-.8s1.2.8 2.4.8c3.2 0 6.6-5 6.6-8.5C25 11 19 6.6 16 9z" fill="currentColor" className="text-[var(--fg)]" /><path d="M17 8c0-2.5 1.5-4.5 4-5 .3 2.6-1.4 4.7-4 5z" fill="#34D399" /></svg>) },
  { name: 'Amazoon', icon: (<svg viewBox="0 0 32 32" className="h-7 w-7"><rect x="3" y="3" width="26" height="26" rx="8" fill="#FF9900" /><path d="M8 20c5 3.5 11 3.5 16 0" stroke="#111" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M21 18.5l3.4 1.3-1.2 3.4" stroke="#111" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M10 15l3-7 3 7M11 13h4" stroke="#111" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>) },
  { name: 'Metta', icon: (<svg viewBox="0 0 32 32" className="h-7 w-7"><path d="M4 21c0-6 3-12 6.5-12 4.5 0 5.5 14 11 14 2.4 0 4.5-3.4 4.5-8.5" stroke="#0A7CFF" strokeWidth="4.2" strokeLinecap="round" fill="none" /></svg>) },
  { name: 'Netflicks', icon: (<svg viewBox="0 0 32 32" className="h-7 w-7"><rect x="7" y="3" width="5" height="26" rx="1" fill="#E50914" /><rect x="20" y="3" width="5" height="26" rx="1" fill="#B20710" /><path d="M7 3h5l13 26h-5z" fill="#E50914" /></svg>) },
];

export default function Collaborators() {
  return (
    <section aria-labelledby="collab-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h2 id="collab-heading" className="text-center text-sm font-semibold text-[var(--muted)]">Teams at these (fictional) companies collaborate on EquiQueue</h2>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {BRANDS.map((b) => (
          <li key={b.name} className="flex min-h-[64px] items-center justify-center gap-2.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--card)] px-3 py-3 hover:border-[var(--accent)]">
            {b.icon}
            <span className="font-display text-sm font-extrabold tracking-[-0.03em] text-[var(--fg)]">{b.name}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-center text-xs text-[var(--muted)]">Fictional demo brands. No real partnership or integration.</p>
    </section>
  );
}
