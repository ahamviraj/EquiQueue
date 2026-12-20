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
    assert.ok(source.includes('text-[#D94814]'), 'Must style mono pill with #D94814 text');
    assert.ok(source.includes('maxLength={6}'), 'Must enforce 6-char maxLength on room code input');
    assert.ok(source.includes('aria-label="Join room code"'), 'Must include aria-label="Join room code"');
    assert.ok(source.includes('bg-[#111315]'), 'Must style Live Demo CTA with #111315');
    assert.ok(source.includes('hover:bg-[#D94814]'), 'Must style Live Demo CTA hover with #D94814');
  });
});
