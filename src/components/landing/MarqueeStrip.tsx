const WORDS = [
  'Fair plans',
  'Focus Mode',
  'One-click rebalance',
  '6-char rooms',
  'Voice onboarding',
  'Verified MVP',
  'Zero login',
];

export default function MarqueeStrip() {
  const row = [...WORDS, ...WORDS];
  return (
    <div
      aria-hidden="true"
      className="mask-fade-x overflow-hidden border-y border-[var(--border-hairline)] py-4"
    >
      <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap font-mono text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
        {[...row, ...row].map((word, i) => (
          <span key={`${word}-${i}`} className="flex items-center gap-10">
            {word}
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--btn)]" />
          </span>
        ))}
      </div>
    </div>
  );
}
