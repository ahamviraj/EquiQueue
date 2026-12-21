'use client';

import { Github } from 'lucide-react';
import { openOverlay } from '@/lib/prefs';
import { useT } from '@/components/chrome/useT';
import EquiTaskMark from './EquiTaskMark';

const REPO = 'https://github.com/ahamviraj/EquiQueue';

interface SiteFooterProps {
  onLaunchDemo: () => void;
  onOpenVoiceOnboarding: () => void;
}

export default function SiteFooter({ onLaunchDemo, onOpenVoiceOnboarding }: SiteFooterProps) {
  const t = useT();
  const link = 'text-sm text-white/60 transition-colors hover:text-[#D4F25A]';
  const head = 'font-mono text-[11px] font-semibold uppercase tracking-widest text-white/40';

  return (
    <footer className="mt-4 px-4 pb-6 sm:px-6">
      <div data-keep className="bg-dark-grid mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#111315] px-6 pt-14 sm:px-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <EquiTaskMark size={32} />
              <span className="font-display text-2xl font-extrabold tracking-[-0.04em] text-white">EquiQueue</span>
            </div>
            <p className="mt-2 font-mono text-xs font-semibold text-[#D4F25A]">AI Workload Balancer &amp; Focus Coach</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              EquiQueue helps student teams split work by effort and capacity, not by task count, and keeps everyone focused on one next step.
            </p>
          </div>

          <nav aria-label="Products" className="lg:col-span-2">
            <p className={head}>{t('footer.products')}</p>
            <ul className="mt-4 space-y-2.5">
              <li><button type="button" onClick={onLaunchDemo} className={link}>Live Demo</button></li>
              <li><button type="button" onClick={onOpenVoiceOnboarding} className={link}>Voice Onboarding</button></li>
              <li><a href="#features" className={link}>Focus Mode</a></li>
              <li><a href="#system" className={link}>Fairness Engine</a></li>
            </ul>
          </nav>

          <nav aria-label="Resources" className="lg:col-span-2">
            <p className={head}>{t('footer.resources')}</p>
            <ul className="mt-4 space-y-2.5">
              <li><a href={`${REPO}#readme`} target="_blank" rel="noreferrer" className={link}>Documentation</a></li>
              <li><a href="#faq" className={link}>Help Center</a></li>
              <li><a href="#faq" className={link}>FAQs</a></li>
              <li><a href={`${REPO}/blob/main/PROJECT_SPEC.md`} target="_blank" rel="noreferrer" className={link}>Guides</a></li>
            </ul>
          </nav>

          <nav aria-label="Company" className="lg:col-span-2">
            <p className={head}>{t('footer.company')}</p>
            <ul className="mt-4 space-y-2.5">
              <li><a href="#system" className={link}>About Us</a></li>
              <li><a href={`${REPO}/issues/new`} target="_blank" rel="noreferrer" className={link}>Contact</a></li>
              <li><a href={`${REPO}/issues`} target="_blank" rel="noreferrer" className={link}>Careers</a></li>
              <li><a href="#partners" className={link}>Partnerships</a></li>
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <p className={head}>{t('footer.credits')}</p>
            <p className="mt-4 text-sm font-semibold text-white">Viraj Kumar</p>
            <p className="text-xs text-white/50">Solo Founder, Product Designer &amp; Developer</p>
            <p className="mt-1 font-mono text-[11px] text-white/40">Team AKIHSNAV</p>
            <a href="https://github.com/ahamviraj" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-[#D4F25A]">
              <Github className="h-4 w-4" aria-hidden="true" /> ahamviraj
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-white/40">© 2026 EquiQueue · ATLAS Hackathon · MG4</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label={t('footer.legal')}>
            <li><button type="button" onClick={() => openOverlay('privacy')} className={link}>Privacy Policy</button></li>
            <li><button type="button" onClick={() => openOverlay('terms')} className={link}>Terms &amp; Conditions</button></li>
            <li><button type="button" onClick={() => openOverlay('cookies')} className={link}>Cookie Preferences</button></li>
          </ul>
        </div>

        <p aria-hidden="true" className="mt-8 select-none translate-y-[0.2em] text-center font-display text-[22vw] font-extrabold leading-[0.8] tracking-[-0.07em] text-white/[0.07] lg:text-[240px]">
          EquiQueue
        </p>
      </div>
    </footer>
  );
}
