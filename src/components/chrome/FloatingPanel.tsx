'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface FloatingPanelProps {
  open: boolean;
  onClose: () => void;
  label: string;
  side: 'left' | 'right';
  offsetClass: string;
  children: ReactNode;
}

export default function FloatingPanel({ open, onClose, label, side, offsetClass, children }: FloatingPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as HTMLElement).closest('[data-fab]')) onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={ref}
          role="dialog"
          aria-label={label}
          initial={{ opacity: 0, y: 16, scale: 0.97, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: side === 'left' ? 'bottom left' : 'bottom right' }}
          className={`fixed bottom-[4.5rem] z-[70] max-h-[calc(100dvh-7rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5 text-[var(--fg)] shadow-2xl ${
            side === 'left' ? 'left-3 sm:left-4' : 'right-3 sm:right-4'
          } ${offsetClass}`}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
