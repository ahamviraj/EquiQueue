'use client';

import {
  AlertTriangle,
  ArrowRightLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  Gauge,
  Mic,
  Scale,
  ShieldCheck,
  Sparkles,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import SectionAura from './SectionAura';

const INPUT_CARDS = [
  {
    icon: Mic,
    title: 'Voice Brief',
    sub: 'Spoken or typed prompt',
    iconClass: 'bg-[var(--brand-lime-soft)] text-[var(--brand-lime-deep)] border-[#4A5E00]/25',
    dotColor: '#6366F1',
  },
  {
    icon: CalendarClock,
    title: 'Deadlines',
    sub: 'Target & exam dates',
    iconClass: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    dotColor: '#F59E0B',
  },
  {
    icon: Gauge,
    title: 'Free Hours',
    sub: 'Weekly student capacity',
    iconClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    dotColor: '#10B981',
  },
  {
    icon: Wrench,
    title: 'Team Skills',
    sub: 'Frontend, Backend, Pitch',
    iconClass: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/25',
    dotColor: '#8B5CF6',
  },
  {
    icon: AlertTriangle,
    title: 'Blocker Flags',
    sub: 'Stuck or overloaded alerts',
    iconClass: 'bg-rose-500/15 text-rose-400 border-rose-500/25',
    dotColor: '#F43F5E',
  },
];

const LEFT_Y = [34, 107, 180, 253, 326];
const RIGHT_Y = [60, 120, 180, 240, 300];
const OUT_COLORS = ['#6366F1', '#F59E0B', '#EC4899', '#10B981', '#6366F1'];

const OUTPUT_QUADRANTS = [
  {
    title: 'Focus Queue',
    icons: [Zap, CheckCircle2],
    tileClass: 'bg-[var(--brand-lime-soft)] text-[var(--brand-lime-deep)] border-[#4A5E00]/25',
    bars: [
      { width: '88%', color: 'bg-[#4A5E00]/80' },
      { width: '64%', color: 'bg-blue-500/60' },
      { width: '48%', color: 'bg-[var(--track)]' },
    ],
  },
  {
    title: 'Fairness & Capacity',
    icons: [Scale, Gauge],
    tileClass: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    bars: [
      { width: '76%', color: 'bg-emerald-500/80' },
      { width: '82%', color: 'bg-amber-500/80' },
      { width: '70%', color: 'bg-[#4A5E00]/70' },
    ],
  },
  {
    title: 'AI Rebalancer',
    icons: [ArrowRightLeft, Sparkles],
    tileClass: 'bg-pink-500/15 text-pink-400 border-pink-500/25',
    bars: [
      { width: '92%', color: 'bg-rose-500/70' },
      { width: '72%', color: 'bg-emerald-500/80' },
      { width: '58%', color: 'bg-emerald-500/70' },
    ],
  },
  {
    title: 'Verified MVP Board',
    icons: [Trophy, ShieldCheck],
    tileClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    bars: [
      { width: '90%', color: 'bg-emerald-500/85' },
      { width: '78%', color: 'bg-teal-500/75' },
      { width: '66%', color: 'bg-emerald-500/55' },
    ],
  },
];

export default function SystemDiagram() {
  return (
    <section
      id="how"
      aria-labelledby="system-heading"
      className="relative mx-auto max-w-6xl scroll-mt-20 overflow-hidden px-4 py-20 sm:px-6"
    >
      <SectionAura variant="violet" />
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id="system-heading"
          className="font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-[var(--fg)] sm:text-5xl"
        >
          Messy inputs in. A fair plan out.
        </h2>
        <p className="mt-4 text-base text-[var(--muted)]">
          What your team needs flows into the AI, and the AI hands back balanced work.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 items-center gap-6 lg:grid-cols-[276px_1fr_420px] lg:gap-0">
        {/* Left Zone: 5 Stacked Input Cards */}
        <ul className="space-y-2.5" aria-label="Team inputs">
          {INPUT_CARDS.map(({ icon: Icon, title, sub, iconClass }) => (
            <li
              key={title}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--card)] px-4 py-3 shadow-sm"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconClass}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[var(--fg)]">
                    {title}
                  </p>
                  <p className="truncate text-xs text-[var(--muted)]">{sub}</p>
                </div>
              </div>
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
            </li>
          ))}
        </ul>

        {/* Center Zone: Radial SVG Fan-In / Fan-Out + Circular EquiQueue AI Hub */}
        <div className="relative flex flex-col items-center justify-center lg:h-[360px]">
          <div
            aria-hidden="true"
            className="mb-3 h-8 w-0.5 border-l-2 border-dashed border-[var(--accent)]/50 lg:hidden"
          />

          <svg
            viewBox="0 0 260 360"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          >
            {LEFT_Y.map((y, idx) => {
              const d = `M 0 ${y} C 65 ${y}, 75 180, 130 180`;
              const pathId = `fan-in-${idx}`;
              return (
                <g key={pathId}>
                  <path
                    id={pathId}
                    d={d}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeDasharray="5 5"
                    className="text-[var(--accent)]/45"
                  />
                  <circle
                    r="3.5"
                    fill={INPUT_CARDS[idx].dotColor}
                    className="motion-reduce:hidden"
                  >
                    <animateMotion
                      dur="2.6s"
                      repeatCount="indefinite"
                      begin={`${idx * 0.35}s`}
                    >
                      <mpath href={`#${pathId}`} />
                    </animateMotion>
                  </circle>
                </g>
              );
            })}

            {RIGHT_Y.map((y, idx) => {
              const d = `M 130 180 C 185 180, 195 ${y}, 260 ${y}`;
              const pathId = `fan-out-${idx}`;
              return (
                <g key={pathId}>
                  <path
                    id={pathId}
                    d={d}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeDasharray="5 5"
                    className="text-[var(--accent)]/45"
                  />
                  <circle
                    r="3.5"
                    fill={OUT_COLORS[idx]}
                    className="motion-reduce:hidden"
                  >
                    <animateMotion
                      dur="2.6s"
                      repeatCount="indefinite"
                      begin={`${0.9 + idx * 0.3}s`}
                    >
                      <mpath href={`#${pathId}`} />
                    </animateMotion>
                  </circle>
                </g>
              );
            })}
          </svg>

          <div className="node-glow relative z-10 flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border border-[var(--accent)]/60 bg-gradient-to-br from-[#111315] to-[#3F6212] text-white shadow-xl shadow-black/20">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
            <span className="mt-0.5 font-display text-xl font-extrabold leading-none">
              AI
            </span>
            <span className="mt-1 text-[10px] font-semibold text-white/85">
              EquiQueue
            </span>
          </div>

          <div
            aria-hidden="true"
            className="mt-3 h-8 w-0.5 border-l-2 border-dashed border-[var(--accent)]/50 lg:hidden"
          />
        </div>

        {/* Right Zone: EquiQueue OS 2x2 Quadrant Card */}
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-6 shadow-sm sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-[var(--fg)]">
              EquiQueue OS
            </h3>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
              Balanced plan
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {OUTPUT_QUADRANTS.map(({ title, icons, tileClass, bars }) => {
              const [IconA, IconB] = icons;
              return (
                <div
                  key={title}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken)] p-3.5"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg border ${tileClass}`}
                    >
                      <IconA className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg border ${tileClass}`}
                    >
                      <IconB className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-[var(--fg)]">
                    {title}
                  </p>
                  <div className="mt-2 space-y-1.5" aria-hidden="true">
                    {bars.map((bar, i) => (
                      <div
                        key={i}
                        className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--track)]"
                      >
                        <div
                          className={`h-full rounded-full ${bar.color}`}
                          style={{ width: bar.width }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
