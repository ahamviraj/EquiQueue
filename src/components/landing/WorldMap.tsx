'use client';

import { useMemo, useState } from 'react';
import { WORLD_DOTS, WORLD_GRID } from '@/lib/world-dots';
import { useT } from '@/components/chrome/useT';

interface Place { id: string; name: string; lat: number; lon: number }

// Illustrative placement only: not real usage or infrastructure data.
const REGIONS: Place[] = [
  { id: 'sf', name: 'North America West', lat: 37.7, lon: -122.4 },
  { id: 'sp', name: 'South America', lat: -23.5, lon: -46.6 },
  { id: 'ln', name: 'Western Europe', lat: 51.5, lon: -0.12 },
  { id: 'lg', name: 'West Africa', lat: 6.5, lon: 3.4 },
  { id: 'mb', name: 'South Asia', lat: 19.07, lon: 72.88 },
  { id: 'tk', name: 'East Asia', lat: 35.7, lon: 139.7 },
  { id: 'sy', name: 'Oceania', lat: -33.8, lon: 151.2 },
];
const SERVERS: Place[] = [
  { id: 'va', name: 'Server · US East', lat: 38.9, lon: -77.4 },
  { id: 'fr', name: 'Server · Europe', lat: 50.1, lon: 8.7 },
  { id: 'sg', name: 'Server · Singapore', lat: 1.35, lon: 103.8 },
];
const ARCS: [string, string][] = [['va', 'sf'], ['va', 'sp'], ['fr', 'ln'], ['fr', 'lg'], ['sg', 'mb'], ['sg', 'sy'], ['sg', 'tk']];

const project = (p: Place) => ({ x: (p.lon + 180) / WORLD_GRID.step, y: (WORLD_GRID.topLat - p.lat) / WORLD_GRID.step });

export default function WorldMap() {
  const t = useT();
  const [active, setActive] = useState<Place | null>(null);

  const dotsPath = useMemo(() => {
    let d = '';
    for (let i = 0; i < WORLD_DOTS.length; i += 2) d += `M${WORLD_DOTS[i]} ${WORLD_DOTS[i + 1]}h.7v.7h-.7z`;
    return d;
  }, []);
  const byId = useMemo(() => Object.fromEntries([...REGIONS, ...SERVERS].map((p) => [p.id, p])), []);

  return (
    <section id="map" aria-labelledby="map-heading" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#52525B]">Global reach</p>
        <h2 id="map-heading" className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-[#111315] sm:text-6xl">
          {t('map.title')}
        </h2>
        <p className="mt-4 text-base text-[#52525B]">
          EquiQueue runs in any browser, so a team in Mumbai and one in São Paulo use the same room code.
        </p>
      </div>

      <div className="relative mt-12 overflow-hidden rounded-[2rem] border border-[var(--border-hairline)] bg-white p-3 sm:p-6">
        <span className="absolute left-4 top-4 z-10 rounded-full bg-[#F0FAC8] px-3 py-1 font-mono text-[11px] font-semibold text-[#4A5E00] sm:left-6 sm:top-6">
          Illustrative map · not live usage data
        </span>
        <svg viewBox={`0 0 ${WORLD_GRID.cols} ${WORLD_GRID.rows}`} role="img" aria-label="Illustrative dot map of regions and server locations" className="w-full" onMouseLeave={() => setActive(null)}>
          <path d={dotsPath} fill="#111315" fillOpacity="0.16" />
          {ARCS.map(([a, b], i) => {
            const A = project(byId[a]);
            const B = project(byId[b]);
            const mx = (A.x + B.x) / 2;
            const my = Math.min(A.y, B.y) - Math.hypot(A.x - B.x, A.y - B.y) * 0.28;
            return <path key={a + b} d={`M${A.x} ${A.y}Q${mx} ${my} ${B.x} ${B.y}`} fill="none" stroke="#111315" strokeOpacity="0.5" strokeWidth="0.18" strokeDasharray="1 1.2" className="map-arc" style={{ animationDelay: `${i * 0.35}s` }} />;
          })}
          {REGIONS.map((r, i) => {
            const { x, y } = project(r);
            return (
              <g key={r.id} tabIndex={0} role="img" aria-label={r.name} onMouseEnter={() => setActive(r)} onFocus={() => setActive(r)} onBlur={() => setActive(null)}>
                <circle cx={x} cy={y} r="1.6" fill="#9DBE16" className="svg-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
                <circle cx={x} cy={y} r="0.9" fill="#D4F25A" stroke="#111315" strokeWidth="0.25" />
              </g>
            );
          })}
          {SERVERS.map((s) => {
            const { x, y } = project(s);
            return (
              <g key={s.id} tabIndex={0} role="img" aria-label={s.name} onMouseEnter={() => setActive(s)} onFocus={() => setActive(s)} onBlur={() => setActive(null)}>
                <rect x={x - 0.9} y={y - 0.9} width="1.8" height="1.8" rx="0.35" fill="#111315" />
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex min-h-[2.25rem] flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] font-semibold text-[#52525B]">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-[#111315] bg-[#D4F25A]" /> Active region (sample)</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-[#111315]" /> Server location (sample)</span>
          </div>
          <p aria-live="polite" className="text-sm font-semibold text-[#111315]">{active ? active.name : 'Hover a marker'}</p>
        </div>
      </div>
    </section>
  );
}
