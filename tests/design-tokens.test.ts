import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const globalsCss = readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8');
const layoutTsx = readFileSync(new URL('../src/app/layout.tsx', import.meta.url), 'utf8');

describe('Warm Studio Light design tokens & typography', () => {
  it('globals.css defines Warm Studio Light palette tokens, display font token, and .bg-studio-grid', () => {
    const requiredTokens = [
      '#F7F6F2',
      '#E6E5E0',
      '#111315',
      '#D94814',
      '#10B981',
      '#F43F5E',
      '--font-display',
      '.bg-studio-grid',
    ];

    for (const token of requiredTokens) {
      assert.ok(
        globalsCss.includes(token),
        `Expected src/app/globals.css to include ${token}`,
      );
    }
  });

  it('layout.tsx loads Plus_Jakarta_Sans with --font-display and styles body with bg-[#F7F6F2] text-[#111315]', () => {
    assert.ok(
      layoutTsx.includes('Plus_Jakarta_Sans'),
      'Expected src/app/layout.tsx to import and configure Plus_Jakarta_Sans',
    );
    assert.ok(
      layoutTsx.includes('--font-display'),
      'Expected src/app/layout.tsx to bind --font-display',
    );
    assert.ok(
      layoutTsx.includes('bg-[#F7F6F2] text-[#111315]'),
      'Expected src/app/layout.tsx body to use bg-[#F7F6F2] text-[#111315]',
    );
  });
});
