'use client';

import { useMemo } from 'react';

/** Subtle fixed grid with drifting glow and a few softly pulsing cells. Decorative only. */
export default function GridBackground() {
  const cells = useMemo(
    () => Array.from({ length: 14 }, (_, i) => ({ id: i, x: (i * 137) % 97, y: (i * 61) % 83, delay: (i * 0.9) % 6 })),
    []
  );
  return (
    <div aria-hidden="true">
      <div className="site-grid" />
      <div className="grid-pulse">
        {cells.map((c) => (
          <i key={c.id} style={{ left: `${Math.round((c.x / 100) * 24) * 56}px`, top: `${Math.round((c.y / 100) * 16) * 56}px`, animationDelay: `${c.delay}s` }} />
        ))}
      </div>
    </div>
  );
}
