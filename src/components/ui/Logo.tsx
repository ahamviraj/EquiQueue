import Image from 'next/image';
import Link from 'next/link';

/** Brand mark from /assets (logo.png) + wordmark. */
export default function Logo({ size = 32, href = '/', showWord = true, className = '' }: { size?: number; href?: string; showWord?: boolean; className?: string }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-2.5 ${className}`} aria-label="EquiQueue home">
      <Image src="/logo.png" alt="" width={size} height={size} priority className="shrink-0" style={{ width: size, height: size }} />
      {showWord ? <span className="font-display text-lg font-extrabold tracking-[-0.04em] text-[var(--fg)]">EquiQueue</span> : null}
    </Link>
  );
}
