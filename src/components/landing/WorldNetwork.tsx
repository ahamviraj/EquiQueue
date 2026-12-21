'use client';

import { useEffect, useMemo, useState } from 'react';
import { WORLD_DOTS, WORLD_GRID } from '@/lib/world-dots';

interface Node { id: string; name: string; lat: number; lon: number }

// Illustrative only: not real usage or infrastructure data.
const HUBS: Node[] = [
  { id: 'va', name: 'Hub · US East', lat: 38.9, lon: -77.4 },
  { id: 'fr', name: 'Hub · Frankfurt', lat: 50.1, lon: 8.7 },
  { id: 'sg', name: 'Hub · Singapore', lat: 1.35, lon: 103.8 },
];
const CLIENTS: Node[] = [
  { id: 'sf', name: 'North America West', lat: 37.7, lon: -122.4 },
  { id: 'sp', name: 'South America', lat: -23.5, lon: -46.6 },
  { id: 'ln', name: 'Western Europe', lat: 51.5, lon: -0.12 },
  { id: 'lg', name: 'West Africa', lat: 6.5, lon: 3.4 },
  { id: 'mb', name: 'South Asia', lat: 19.07, lon: 72.88 },
  { id: 'tk', name: 'East Asia', lat: 35.7, lon: 139.7 },
  { id: 'sy', name: 'Oceania', lat: -33.8, lon: 151.2 },
];
const LINKS: [string, string][] = [['va', 'sf'], ['va', 'sp'], ['fr', 'ln'], ['fr', 'lg'], ['sg', 'mb'], ['sg', 'sy'], ['sg', 'tk'], ['va', 'fr'], ['fr', 'sg']];

const project = (p: Node) => ({ x: (p.lon + 180) / WORLD_GRID.step, y: (WORLD_GRID.topLat - p.lat) / WORLD_GRID.step });
const arc = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const mx = (a.x + b.x) / 2;
  const my = Math.min(a.y, b.y) - Math.hypot(a.x - b.x, a.y - b.y) * 0.28;
  return `M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}`;
};

export default function WorldNetwork() {
  const [active, setActive] = useState<Node | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1800);
    return () => window.clearInterval(id);
  }, []);

  const dotsPath = useMemo(() => {
    let d = '';
    for (let i = 0; i < WORLD_DOTS.length; i += 2) d += `M${WORLD_DOTS[i]} ${WORLD_DOTS[i + 1]}h.7v.7h-.7z`;
    return d;
  }, []);
  const byId = useMemo(() => Object.fromEntries([...HUBS, ...CLIENTS].map((p) => [p.id, p])), []);
  const latency = (i: number) => 18 + ((tick * 7 + i * 13) % 31);

  return (
    <section id="network" aria-labelledby="map-heading" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="map-heading" className="font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-[var(--fg)] sm:text-5xl">Built for teams everywhere</h2>
        <p className="mt-4 text-base text-[var(--muted)]">A team in Mumbai and one in São Paulo use the same room code, routed through a global server network.</p>
      </div>
      <div className="relative mt-10 overflow-hidden rounded-[2rem] border border-[var(--border-hairline)] bg-[var(--card)] p-3 sm:p-6">
        <span className="absolute left-4 top-4 z-10 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-soft-fg)] sm:left-6 sm:top-6">Illustrative network · not live data</span>
        <svg viewBox={`0 0 ${WORLD_GRID.cols} ${WORLD_GRID.rows}`} role="img" aria-label="Illustrative dot map of server hubs connected to regions" className="mt-6 w-full" onMouseLeave={() => setActive(null)}>
          <defs>
            <radialGradient id="hubglow"><stop offset="0" stopColor="#818CF8" stopOpacity=".9" /><stop offset="1" stopColor="#818CF8" stopOpacity="0" /></radialGradient>
          </defs>
          <path d={dotsPath} fill="var(--fg)" fillOpacity="0.16" />
          {LINKS.map(([a, b], i) => {
            const d = arc(project(byId[a]), project(byId[b]));
            return (
              <g key={a + b}>
                <path d={d} fill="none" stroke="#818CF8" strokeOpacity="0.55" strokeWidth="0.2" strokeDasharray="1 1.2" className="map-arc" />
                <circle r="0.55" fill="#C7D2FE">
                  <animateMotion dur={`${3 + (i % 4) * 0.7}s`} begin={`${i * 0.4}s`} repeatCount="indefinite" path={d} />
                </circle>
              </g>
            );
          })}
          {CLIENTS.map((r, i) => {
            const { x, y } = project(r);
            return (
              <g key={r.id} tabIndex={0} role="img" aria-label={r.name} onMouseEnter={() => setActive(r)} onFocus={() => setActive(r)} onBlur={() => setActive(null)}>
                <circle cx={x} cy={y} r="1.6" fill="#10B981" fillOpacity="0.6" className="svg-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
                <circle cx={x} cy={y} r="0.85" fill="#34D399" stroke="#064E3B" strokeWidth="0.2" />
              </g>
            );
          })}
          {HUBS.map((s) => {
            const { x, y } = project(s);
            return (
              <g key={s.id} tabIndex={0} role="img" aria-label={s.name} onMouseEnter={() => setActive(s)} onFocus={() => setActive(s)} onBlur={() => setActive(null)}>
                <circle cx={x} cy={y} r="3.4" fill="url(#hubglow)" className="svg-pulse" />
                <rect x={x - 1.1} y={y - 1.1} width="2.2" height="2.2" rx="0.5" fill="#6366F1" stroke="#E0E7FF" strokeWidth="0.25" />
                <path d={`M${x - 0.55} ${y - 0.2}h1.1M${x - 0.55} ${y + 0.35}h1.1`} stroke="#E0E7FF" strokeWidth="0.2" />
              </g>
            );
          })}
        </svg>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {HUBS.map((h, i) => (
            <div key={h.id} className="flex items-center justify-between rounded-2xl bg-[var(--sunken)] px-4 py-3 text-sm">
              <span className="flex items-center gap-2 font-semibold text-[var(--fg)]"><span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />{h.name.replace('Hub · ', '')}</span>
              <span className="font-mono text-xs tabular-nums text-[var(--muted)]">{latency(i)} ms</span>
            </div>
          ))}
        </div>
        <p aria-live="polite" className="mt-3 min-h-[1.5rem] text-center text-sm font-semibold text-[var(--fg)]">{active ? active.name : 'Hover or focus a marker'}</p>
      </div>
    </section>
  );
}
