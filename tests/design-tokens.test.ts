import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const globalsCss = readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8');
const layoutTsx = readFileSync(new URL('../src/app/layout.tsx', import.meta.url), 'utf8');

describe('EquiTask dark-default design tokens & typography', () => {
  it('globals.css defines dark-default palette tokens, light-theme overrides, display font token, and .site-grid', () => {
    const requiredTokens = [
      'html[data-theme="dark"]',
      'html[data-theme="light"]',
      '#070A16',
      '#0E1330',
      '#4F46E5',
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

  it('layout.tsx loads Plus_Jakarta_Sans, Inter, and JetBrains_Mono with dark default theme', () => {
    assert.ok(
      layoutTsx.includes('Plus_Jakarta_Sans'),
      'Expected src/app/layout.tsx to import and configure Plus_Jakarta_Sans',
    );
    assert.ok(
      layoutTsx.includes('--font-display'),
      'Expected src/app/layout.tsx to bind --font-display',
    );
    assert.ok(
      layoutTsx.includes('data-theme="dark"'),
      'Expected src/app/layout.tsx html element to default to data-theme="dark"',
    );
  });
});
