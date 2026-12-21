export type AuraVariant = 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet' | 'sky';

interface AuraPalette {
  primaryOrb: string;
  secondaryOrb: string;
  ring: string;
}

const PALETTES: Record<AuraVariant, AuraPalette> = {
  indigo: {
    primaryOrb: 'bg-[#D4F25A]/30',
    secondaryOrb: 'bg-emerald-500/20',
    ring: 'border-[#4A5E00]/15',
  },
  emerald: {
    primaryOrb: 'bg-emerald-500/30',
    secondaryOrb: 'bg-teal-500/25',
    ring: 'border-emerald-400/15',
  },
  rose: {
    primaryOrb: 'bg-rose-500/25',
    secondaryOrb: 'bg-pink-500/20',
    ring: 'border-rose-400/15',
  },
  amber: {
    primaryOrb: 'bg-amber-500/25',
    secondaryOrb: 'bg-orange-500/20',
    ring: 'border-amber-400/15',
  },
  violet: {
    primaryOrb: 'bg-emerald-500/25',
    secondaryOrb: 'bg-fuchsia-500/20',
    ring: 'border-emerald-500/15',
  },
  sky: {
    primaryOrb: 'bg-sky-500/30',
    secondaryOrb: 'bg-cyan-500/20',
    ring: 'border-sky-400/15',
  },
};

export interface SectionAuraProps {
  variant?: AuraVariant;
  className?: string;
}

export default function SectionAura({
  variant = 'indigo',
  className = '',
}: SectionAuraProps) {
  const palette = PALETTES[variant];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <div
        className={`absolute -left-24 -top-24 h-72 w-72 rounded-full blur-3xl opacity-30 sm:h-96 sm:w-96 ${palette.primaryOrb}`}
      />
      <div
        className={`absolute -bottom-24 -right-24 h-72 w-72 rounded-full blur-3xl opacity-25 sm:h-96 sm:w-96 ${palette.secondaryOrb}`}
      />
      <div
        className={`absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border opacity-35 sm:h-[520px] sm:w-[520px] ${palette.ring}`}
      />
      <div
        className={`absolute right-12 top-10 h-40 w-40 rounded-full border opacity-25 ${palette.ring}`}
      />
    </div>
  );
}
