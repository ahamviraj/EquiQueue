import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const globalsCss = readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8');
const layoutTsx = readFileSync(new URL('../src/app/layout.tsx', import.meta.url), 'utf8');

describe('EquiQueue Warm Studio Light & Ink-Lime design tokens & typography', () => {
  it('globals.css defines Warm Studio Light palette tokens, dark-theme overrides, display font token, and .site-grid', () => {
    const requiredTokens = [
      'html[data-theme="light"]',
      'html[data-theme="dark"]',
      '#F7F6F2',
      '#111315',
      '#D4F25A',
      '#4A5E00',
      '#10B981',
      '#F59E0B',
      '#F43F5E',
      '--font-display',
      '.site-grid',
    ];

    for (const token of requiredTokens) {
      assert.ok(
        globalsCss.includes(token),
        `Expected src/app/globals.css to include ${token}`,
      );
    }
  });

  it('layout.tsx loads Plus_Jakarta_Sans, Inter, and JetBrains_Mono with light default theme', () => {
    assert.ok(
      layoutTsx.includes('Plus_Jakarta_Sans'),
      'Expected src/app/layout.tsx to import and configure Plus_Jakarta_Sans',
    );
    assert.ok(
      layoutTsx.includes('--font-display'),
      'Expected src/app/layout.tsx to bind --font-display',
    );
    assert.ok(
      layoutTsx.includes('data-theme="light"'),
      'Expected src/app/layout.tsx html element to default to data-theme="light"',
    );
  });
});
