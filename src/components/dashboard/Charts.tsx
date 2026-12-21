'use client';

import { motion } from 'motion/react';

export function BarChart({ data, height = 160 }: { data: { label: string; a: number; b?: number }[]; height?: number }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.a, d.b ?? 0)));
  return (
    <div role="img" aria-label={`Bar chart: ${data.map((d) => `${d.label} ${d.a}h`).join(', ')}`} className="flex items-end gap-2" style={{ height }}>
      {data.map((d, i) => (
        <div key={d.label + i} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-1">
          <div className="flex flex-1 items-end justify-center gap-1">
            <motion.div initial={{ height: 0 }} animate={{ height: `${(d.a / max) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.04 }} className="w-full max-w-[18px] rounded-t-md bg-[var(--accent)]" title={`${d.a}h planned`} />
            {d.b !== undefined ? <motion.div initial={{ height: 0 }} animate={{ height: `${(d.b / max) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.04 + 0.1 }} className="w-full max-w-[18px] rounded-t-md bg-emerald-400" title={`${d.b}h done`} /> : null}
          </div>
          <span className="truncate text-center text-[10px] text-[var(--muted)]">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Ring({ pct, size = 96, stroke = 10, color = '#6366F1', label }: { pct: number; size?: number; stroke?: number; color?: string; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, pct));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label ?? 'Progress'} ${Math.round(v)} percent`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - v / 100) }} transition={{ duration: 1, ease: 'easeOut' }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-extrabold tabular-nums text-[var(--fg)]">{Math.round(v)}%</span>
    </div>
  );
}

export function Progress({ pct, color = 'var(--accent)', label }: { pct: number; color?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, pct));
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[var(--track)]" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <motion.div initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full" style={{ background: color }} />
    </div>
  );
}

export function Sparkline({ values, color = '#10B981' }: { values: number[]; color?: string }) {
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => `${(i / Math.max(values.length - 1, 1)) * 100},${30 - (v / max) * 26}`).join(' ');
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-10 w-full" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
