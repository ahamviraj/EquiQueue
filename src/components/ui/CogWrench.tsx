import { useId } from 'react';

/** Custom accessibility/theme icon: a cogwheel with a wrench through it. Inherits currentColor. */
export default function CogWrench({ className = 'h-5 w-5' }: { className?: string }) {
  const id = useId();
  const teeth = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="0 0 64 64" className={className} fill="currentColor" aria-hidden="true">
      <defs>
        <mask id={id}>
          <rect width="64" height="64" fill="white" />
          <circle cx="32" cy="32" r="15.5" fill="black" />
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        <circle cx="32" cy="32" r="21" />
        {teeth.map((a) => (
          <rect key={a} x="28" y="3" width="8" height="10" rx="3" transform={`rotate(${a} 32 32)`} />
        ))}
      </g>
      {/* wrench: jaw head top-right, handle to bottom-left */}
      <path
        d="M41.5 17.5a7.6 7.6 0 0 0-9.3 9.9L15.4 44.2a3.1 3.1 0 0 0 4.4 4.4l16.8-16.8a7.6 7.6 0 0 0 9.9-9.3l-4.6 4.6-4.2-1-1-4.2z"
      />
      <circle cx="18" cy="46" r="1.3" fill="var(--card, #fff)" />
    </svg>
  );
}
