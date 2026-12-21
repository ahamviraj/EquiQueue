'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { usePrefs } from '@/lib/prefs';
import { useT } from '@/components/chrome/useT';
import SectionAura from './SectionAura';

/** Set to e.g. '/demo.mp4' (file in /public) to show a real product video instead of the animated walkthrough. */
const DEMO_VIDEO_SRC: string | null = null;

const SCENES = [
  { tag: '01 · Brief', title: 'Say the brief out loud', text: 'Voice or text. EquiQueue pulls out deliverables, deadline, roles and weekly free hours.' },
  { tag: '02 · Plan', title: 'Get effort-weighted tasks', text: 'Tasks are sized in hours and matched to each member’s skills and capacity.' },
  { tag: '03 · Overload', title: 'See trouble before it hits', text: 'Anyone above 100% of their free hours lights up, with the fairness score beside it.' },
  { tag: '04 · Rebalance', title: 'Approve one swap', text: 'AI shows a before → after diff. The leader approves it in a single click.' },
] as const;

const SCENE_MS = 4200;

function SceneVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="flex h-full flex-col justify-center gap-5 p-6">
        <div className="flex h-16 items-center gap-1" aria-hidden="true">
          {Array.from({ length: 32 }).map((_, i) => (
            <span key={i} className="w-full rounded-full bg-[var(--accent)]" style={{ height: `${20 + ((i * 37) % 70)}%`, animation: `float-soft ${1 + (i % 5) * 0.2}s ease-in-out infinite` }} />
          ))}
        </div>
        <p className="font-mono text-sm leading-relaxed text-white/80">
          “We have 4 students and 7 days. Jordan leads, 8 free hours a week. Priya does frontend, 6 hours…”
        </p>
      </div>
    );
  }
  if (index === 1) {
    const rows = [['Design room card', '3h', 'Priya'], ['Build search API', '4h', 'Leo'], ['Write user tests', '2.5h', 'Sam'], ['Deploy hosting', '3.5h', 'Leo']];
    return (
      <ul className="flex h-full flex-col justify-center gap-2.5 p-6">
        {rows.map(([task, h, who], i) => (
          <motion.li key={task} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] px-4 py-3 text-sm text-white">
            <span className="flex-1 font-semibold">{task}</span>
            <span className="font-mono text-xs text-white/60">{h}</span>
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-semibold text-[#111315]">{who}</span>
          </motion.li>
        ))}
      </ul>
    );
  }
  const after = index === 3;
  const bars = [['Leo', after ? 70 : 130], ['Sam', after ? 83 : 50], ['Priya', 78]] as const;
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-6">
      <div className="flex items-baseline gap-3 text-white">
        <span className="font-display text-5xl font-extrabold tabular-nums tracking-[-0.05em]">{after ? 95 : 66}%</span>
        <span className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${after ? 'bg-[#10B981]/20 text-[#6EE7B7]' : 'bg-[#F43F5E]/20 text-[#FDA4AF]'}`}>
          {after ? 'Balanced' : '1 overloaded'}
        </span>
      </div>
      {bars.map(([name, pct]) => (
        <div key={name}>
          <div className="flex justify-between font-mono text-xs text-white/70"><span>{name}</span><span>{pct}%</span></div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/10">
            <motion.div initial={false} animate={{ width: `${Math.min(pct, 100)}%` }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className={`h-full rounded-full ${pct > 100 ? 'bg-[#F43F5E]' : 'bg-[#10B981]'}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DemoTour() {
  const t = useT();
  const { reduceMotion } = usePrefs();
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || reduceMotion || DEMO_VIDEO_SRC) return;
    const id = window.setTimeout(() => setScene((s) => (s + 1) % SCENES.length), SCENE_MS);
    return () => window.clearTimeout(id);
  }, [scene, playing, reduceMotion]);

  return (
    <section id="demo" aria-labelledby="tour-heading" className="relative mx-auto max-w-6xl overflow-hidden px-4 pt-24 sm:px-6">
      <SectionAura variant="sky" />
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">Product tour</p>
        <h2 id="tour-heading" className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-[var(--fg)] sm:text-6xl">
          {t('tour.title')}
        </h2>
      </div>

      <div className="mt-12 overflow-hidden rounded-[2rem] border border-[var(--border-hairline)] bg-[var(--track)]/70 p-2.5 sm:p-4">
        {DEMO_VIDEO_SRC ? (
          <video src={DEMO_VIDEO_SRC} controls playsInline preload="metadata" className="aspect-video w-full rounded-3xl bg-[var(--btn)]" />
        ) : (
          <div data-keep className="grid overflow-hidden rounded-3xl bg-[var(--btn)] md:grid-cols-2">
            <div className="flex flex-col justify-between p-6 sm:p-10">
              <AnimatePresence mode="wait">
                <motion.div key={scene} initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4 }}>
                  <span className="rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[11px] font-semibold text-[#111315]">{SCENES[scene].tag}</span>
                  <h3 className="mt-5 font-display text-3xl font-extrabold tracking-[-0.04em] text-white">{SCENES[scene].title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">{SCENES[scene].text}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-8 flex items-center gap-3">
                <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause tour' : 'Play tour'} className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--card)] text-[var(--fg)] hover:bg-[var(--accent)] hover:text-[#111315]">
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <div className="flex flex-1 gap-1.5">
                  {SCENES.map((s, i) => (
                    <button key={s.tag} type="button" onClick={() => setScene(i)} aria-label={`Go to ${s.tag}`} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
                      <span className="block h-full rounded-full bg-[var(--accent)]" style={{ width: i < scene ? '100%' : i === scene ? '100%' : '0%', transformOrigin: 'left', animation: i === scene && playing && !reduceMotion ? `tour-fill ${SCENE_MS}ms linear` : undefined, opacity: i <= scene ? 1 : 0 }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="min-h-[300px] border-t border-white/10 bg-[var(--panel)] md:border-l md:border-t-0">
              <AnimatePresence mode="wait">
                <motion.div key={scene} className="h-full" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
                  <SceneVisual index={scene} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
