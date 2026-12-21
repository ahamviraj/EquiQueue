'use client';

export default function EquiTaskMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="8" fill="#111315" />
      <path
        d="M7 10.5H21M14 10.5V20M8.5 16.5L11.5 19.5M19.5 16.5L16.5 19.5"
        stroke="#D4F25A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
