'use client';

const SPARKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return { dx: Math.cos(a) * 52, dy: Math.sin(a) * 52, c: ['#6366F1', '#10B981', '#A78BFA', '#F59E0B'][i % 4] };
});

/** Animated completion mark: drawn ring + check with a burst of sparks. */
export default function SuccessBurst({ size = 72 }: { size?: number }) {
  return (
    <div role="img" aria-label="Success" className="relative mx-auto" style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" width={size} height={size} fill="none">
        <circle cx="32" cy="32" r="27" stroke="#10B981" strokeWidth="4" strokeLinecap="round" className="ring-path" transform="rotate(-90 32 32)" />
        <path d="M20 33 l8 8 16-17" stroke="#10B981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="check-path" />
      </svg>
      {SPARKS.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="spark absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full"
          style={{ background: s.c, ['--dx' as string]: `${s.dx}px`, ['--dy' as string]: `${s.dy}px` }}
        />
      ))}
    </div>
  );
}
