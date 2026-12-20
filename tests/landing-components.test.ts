import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readComponent = (relativePath: string) =>
  readFileSync(new URL(relativePath, import.meta.url), 'utf8');

describe('Landing shared components (EquiTaskMark, LandingLoader, LandingNav)', () => {
  it('EquiTaskMark uses #equitask-grad with #D94814 -> #111315 gradient and balance path', () => {
    const source = readComponent('../src/components/landing/EquiTaskMark.tsx');
    assert.ok(source.includes('export default function EquiTaskMark'), 'Should export default EquiTaskMark');
    assert.ok(source.includes('size = 28'), 'Should accept size prop defaulting to 28');
    assert.ok(source.includes('equitask-grad'), 'Should define #equitask-grad linearGradient');
    assert.ok(source.includes('#D94814'), 'Should use Terracotta #D94814 stop');
    assert.ok(source.includes('#111315'), 'Should use Ink #111315 stop');
    assert.ok(
      source.includes('M7 10.5H21M14 10.5V20M8.5 16.5L11.5 19.5M19.5 16.5L16.5 19.5'),
      'Should preserve the crisp balance/scale SVG path',
    );
  });

  it('LandingLoader is a client component using useReducedMotion, 0.65s hairline, and non-blocking onComplete', () => {
    const source = readComponent('../src/components/landing/LandingLoader.tsx');
    assert.ok(source.includes("'use client'"), "Must start with 'use client'");
    assert.ok(source.includes('useReducedMotion'), 'Must use useReducedMotion from motion/react');
    assert.ok(source.includes('motion/react'), 'Must import from motion/react');
    assert.ok(source.includes('onComplete'), 'Must accept and call onComplete');
    assert.ok(source.includes('0.65'), 'Must animate hairline over 0.65s');
    assert.ok(source.includes('#D94814'), 'Must use Terracotta #D94814 hairline');
    assert.ok(source.includes('pointer-events-none'), 'Must be non-blocking via pointer-events-none');
    assert.ok(source.includes('EquiTaskMark'), 'Must render subtle EquiTaskMark pulse');
  });

  it('LandingNav is a client floating glass pill navbar with brand, room join form, and demo CTA', () => {
    const source = readComponent('../src/components/landing/LandingNav.tsx');
    assert.ok(source.includes("'use client'"), "Must start with 'use client'");
    assert.ok(source.includes('export interface LandingNavProps'), 'Must export LandingNavProps');
    assert.ok(source.includes('joinCodeInput'), 'Must accept joinCodeInput prop');
    assert.ok(source.includes('onJoinCodeChange'), 'Must accept onJoinCodeChange prop');
    assert.ok(source.includes('onJoinRoom'), 'Must accept onJoinRoom prop');
    assert.ok(source.includes('onLaunchDemo'), 'Must accept onLaunchDemo prop');
    assert.ok(source.includes('EquiTaskMark'), 'Must include EquiTaskMark');
    assert.ok(source.includes('font-display'), 'Must style EquiTask wordmark with font-display');
    assert.ok(source.includes('ATLAS 2026 · MG4'), 'Must include ATLAS 2026 · MG4 mono pill');
    assert.ok(source.includes('bg-[#FFF0EB]'), 'Must style mono pill with #FFF0EB background');
    assert.ok(source.includes('text-[#B83B0E]'), 'Must style mono pill with #B83B0E text for WCAG AA');
    assert.ok(source.includes('maxLength={6}'), 'Must enforce 6-char maxLength on room code input');
    assert.ok(source.includes('aria-label="Join room code"'), 'Must include aria-label="Join room code"');
    assert.ok(source.includes('bg-[#111315]'), 'Must style Live Demo CTA with #111315');
    assert.ok(source.includes('hover:bg-[#B83B0E]'), 'Must style Live Demo CTA hover with #B83B0E for WCAG AA');
  });
});

describe('Landing hero, workbench, and feature steps (HeroSection, FairnessWorkbench, FeatureSteps)', () => {
  it('HeroSection renders staggered motion entrance, eyebrow, 3 primary CTAs, and inline 6-char room join form with role="alert"', () => {
    const source = readComponent('../src/components/landing/HeroSection.tsx');
    assert.ok(source.includes("'use client'"), "Must start with 'use client'");
    assert.ok(source.includes('export interface HeroSectionProps'), 'Must export HeroSectionProps');
    assert.ok(source.includes('useReducedMotion'), 'Must respect useReducedMotion');
    assert.ok(source.includes('font-display'), 'Must use font-display for headline');
    assert.ok(source.includes('AI Workload Balancer · Focus Coach'), 'Must include eyebrow pill');
    assert.ok(source.includes('Fairly'), 'Must include Fairly editorial pill badge');
    assert.ok(source.includes('Launch 1-Click Live Demo'), 'Must include Launch 1-Click Live Demo CTA');
    assert.ok(source.includes('Create Room (6-Char Code)'), 'Must include Create Room (6-Char Code) CTA');
    assert.ok(source.includes('Try Voice Onboarding'), 'Must include Try Voice Onboarding CTA');
    assert.ok(source.includes('maxLength={6}'), 'Must enforce 6-char maxLength');
    assert.ok(source.includes('aria-label="Enter 6-char room code"'), 'Must include aria-label="Enter 6-char room code"');
    assert.ok(source.includes('Join Room'), 'Must include Join Room submit button');
    assert.ok(source.includes('role="alert"'), 'Must render role="alert" for joinError');
  });

  it('FairnessWorkbench renders stone-gray frame, layoutId toggle, auto-cycle with clearTimeout, telemetry bars, and demo footer', () => {
    const source = readComponent('../src/components/landing/FairnessWorkbench.tsx');
    assert.ok(source.includes("'use client'"), "Must start with 'use client'");
    assert.ok(source.includes('export interface FairnessWorkbenchProps'), 'Must export FairnessWorkbenchProps');
    assert.ok(source.includes('useReducedMotion'), 'Must respect useReducedMotion');
    assert.ok(source.includes('bg-[#E6E5E0]/75'), 'Must use stone-gray plastic.mp4-inspired frame');
    assert.ok(source.includes('layoutId="workbench-mode-pill"'), 'Must use layoutId="workbench-mode-pill"');
    assert.ok(source.includes('66%'), 'Must include 66% Fairness state');
    assert.ok(source.includes('95%'), 'Must include 95% Fairness state');
    assert.ok(source.includes('clearTimeout'), 'Must cancel auto-cycle timer with clearTimeout on interaction');
    assert.ok(source.includes('tabular-nums'), 'Must use tabular-nums for telemetry');
    assert.ok(source.includes('Maya Patel'), 'Must show Maya Patel telemetry');
    assert.ok(source.includes('Sam Rivera'), 'Must show Sam Rivera telemetry');
    assert.ok(source.includes('-3.5h load'), 'Must include -3.5h load delta pill');
    assert.ok(source.includes('+3.5h balanced'), 'Must include +3.5h balanced delta pill');
    assert.ok(source.includes('+29% Fairness'), 'Must include +29% Fairness delta pill');
    assert.ok(source.includes('Open This Room in Live Demo'), 'Must include Open This Room in Live Demo button');
  });

  it('FeatureSteps renders 3 architectural hairline cards with staggered whileInView reveal', () => {
    const source = readComponent('../src/components/landing/FeatureSteps.tsx');
    assert.ok(source.includes("'use client'"), "Must start with 'use client'");
    assert.ok(source.includes('export default function FeatureSteps'), 'Must export default FeatureSteps');
    assert.ok(source.includes('useReducedMotion'), 'Must respect useReducedMotion');
    assert.ok(source.includes('whileInView'), 'Must use whileInView for scroll reveal');
    assert.ok(source.includes('01 · VOICE / BRIEF'), 'Must include step 01 · VOICE / BRIEF');
    assert.ok(source.includes('02 · AI FAIRNESS ENGINE'), 'Must include step 02 · AI FAIRNESS ENGINE');
    assert.ok(source.includes('03 · FOCUS MODE'), 'Must include step 03 · FOCUS MODE');
  });
});
