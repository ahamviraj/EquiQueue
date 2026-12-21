'use client';

import { ArrowUpRight } from 'lucide-react';

export default function FinalCta({ onLaunchDemo }: { onLaunchDemo: () => void }) {
  return (
    <footer className="mt-20 px-4 pb-6 sm:px-6">
      <div className="bg-dark-grid mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#111315] px-6 pt-16 text-center sm:pt-24">
        <h2 className="mx-auto max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-white sm:text-6xl">
          Good plans. <span className="text-[#D4F25A]">Fair teams.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm text-white/60">
          Try the full flow in under a minute: Focus, Swap, Approve, Verify, MVP.
        </p>
        <button
          type="button"
          onClick={onLaunchDemo}
          className="mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#D4F25A] px-6 py-3 text-sm font-semibold text-[#111315] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F25A]/60"
        >
          Launch Live Demo
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <p
          aria-hidden="true"
          className="mt-14 select-none translate-y-[0.18em] font-display text-[22vw] font-extrabold leading-[0.8] tracking-[-0.07em] text-white/[0.08] lg:text-[240px]"
        >
          EquiQueue
        </p>
      </div>
      <p className="mt-4 text-center font-mono text-xs text-[#52525B]">
        © 2026 EquiQueue · ATLAS Hackathon · MG4
      </p>
    </footer>
  );
}
