'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Play, Sparkles, X } from 'lucide-react';
import { useStartDemo } from '@/components/site/useStartDemo';

const MEMBERS = [
  { n: 'Maya', pct: 72, c: '#10B981' },
  { n: 'Leo', pct: 118, c: '#F43F5E' },
  { n: 'Sam', pct: 55, c: '#10B981' },
  { n: 'Alex', pct: 88, c: '#F59E0B' },
];

/** Right-hand demo video player with animated poster preview. */
function DemoVideoPlayer() {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-[#D4F25A]/35 via-emerald-400/20 to-[#111315]/10 blur-2xl" aria-hidden="true" />
      <div className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--panel)] shadow-2xl shadow-black/20">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F43F5E]" /><span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" /><span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
          <span className="ml-3 truncate rounded-full bg-white/10 px-3 py-0.5 font-mono text-[11px] text-white/60">equiqueue.example/demo</span>
        </div>
        <div className="relative aspect-video">
          <div className="absolute inset-0 grid grid-cols-[1fr_1.1fr] gap-3 p-4 sm:p-5" aria-hidden="true">
            <div className="space-y-2.5 rounded-2xl bg-white/[0.04] p-3">
              <p className="text-[11px] font-semibold text-white/70">Utilization</p>
              {MEMBERS.map((m, i) => (
                <div key={m.n}>
                  <div className="flex justify-between text-[10px] text-white/60"><span>{m.n}</span><span className="tabular-nums">{m.pct}%</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(m.pct, 100)}%` }} transition={{ delay: 0.4 + i * 0.12, duration: 0.9 }} className="h-full rounded-full" style={{ background: m.c }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 rounded-2xl bg-white/[0.04] p-3">
              <p className="text-[11px] font-semibold text-white/70">Focus task</p>
              <div className="rounded-xl bg-[#D4F25A]/15 p-2.5"><p className="text-[11px] font-bold text-white">Interactive map polish</p><p className="mt-0.5 text-[10px] text-white/60">3h · due Mon</p></div>
              <div className="flex items-center gap-1.5 rounded-xl bg-emerald-500/15 p-2 text-[10px] font-semibold text-emerald-300"><Sparkles className="h-3 w-3" /> Rebalance: 66% → 95%</div>
            </div>
          </div>
          <AnimatePresence>
            {!playing ? (
              <motion.button key="play" type="button" onClick={() => setPlaying(true)} exit={{ opacity: 0 }} aria-label="Play EquiQueue pitch video" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#111315]/60 backdrop-blur-[2px]">
                <span className="node-glow flex h-16 w-16 items-center justify-center rounded-full bg-[var(--btn)] text-white shadow-xl"><Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" /></span>
                <span className="rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white">Watch pitch video</span>
              </motion.button>
            ) : (
              <motion.div key="video" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black">
                <video
                  src="/pitch-video.mp4"
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-contain"
                >
                  Your browser does not support embedded video playback.
                </video>
                <button
                  type="button"
                  onClick={() => setPlaying(false)}
                  aria-label="Close video player"
                  className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur hover:bg-black"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-[var(--muted)]">EquiQueue product walkthrough</figcaption>
    </figure>
  );
}

export default function Hero() {
  const startDemo = useStartDemo();
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-24">
      <div className="text-center lg:text-left">
        <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-text)]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" /> AI workload balancer &amp; focus coach
        </p>
        <h1 className="mt-5 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.05em] text-[var(--fg)] sm:text-6xl xl:text-7xl">
          Team workloads, <span className="text-gradient">fairly balanced.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-[var(--muted)] sm:text-lg lg:mx-0">
          Say your project brief out loud. EquiQueue turns it into capacity-weighted tasks, spots overload before deadlines slip, and gives everyone one calm thing to do next.
        </p>
        <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start">
          <Link href="/onboarding" className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-7 text-base font-semibold text-white shadow-lg shadow-black/20 hover:bg-[var(--btn-hover)]">
            Try for free <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <button type="button" onClick={startDemo} className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--card)] px-7 text-base font-semibold text-[var(--fg)] hover:bg-[var(--sunken)]">
            <Play className="h-4 w-4" aria-hidden="true" /> Launch 1-click demo
          </button>
        </div>
        <p className="mt-4 text-xs text-[var(--muted)]">No card needed. Demo data is sample content.</p>
      </div>
      <DemoVideoPlayer />
    </section>
  );
}
