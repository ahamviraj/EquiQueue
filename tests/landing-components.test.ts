import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readComponent = (relativePath: string) =>
  readFileSync(new URL(relativePath, import.meta.url), 'utf8');

describe('Landing & Dashboard components (EquiTaskMark, Hero, DashboardShell)', () => {
  it('EquiTaskMark renders SVG balance mark with crisp balance path', () => {
    const source = readComponent('../src/components/landing/EquiTaskMark.tsx');
    assert.ok(source.includes('export default function EquiTaskMark'), 'Should export default EquiTaskMark');
    assert.ok(source.includes('size = 28'), 'Should accept size prop defaulting to 28');
    assert.ok(
      source.includes('M7 10.5H21M14 10.5V20M8.5 16.5L11.5 19.5M19.5 16.5L16.5 19.5'),
      'Should preserve the crisp balance/scale SVG path',
    );
  });

  it('Hero renders demo launcher, utilization preview, and rebalance highlight', () => {
    const source = readComponent('../src/components/landing/Hero.tsx');
    assert.ok(source.includes("'use client'"), "Must start with 'use client'");
    assert.ok(source.includes('useStartDemo'), 'Must wire useStartDemo for 1-click demo entry');
    assert.ok(source.includes('Utilization'), 'Must preview member utilization');
    assert.ok(source.includes('Rebalance: 66% → 95%'), 'Must preview Fairness Score rebalance');
  });

  it('DashboardShell wires all 6 dashboard navigation routes and useRoom', () => {
    const source = readComponent('../src/components/dashboard/DashboardShell.tsx');
    assert.ok(source.includes("'use client'"), "Must start with 'use client'");
    assert.ok(source.includes('useRoom'), 'Must connect to useRoom');
    for (const route of ['/dashboard', '/dashboard/tasks', '/dashboard/projects', '/dashboard/team', '/dashboard/files', '/dashboard/billing']) {
      assert.ok(source.includes(route), `Must include ${route} in dashboard navigation`);
    }
  });
});
