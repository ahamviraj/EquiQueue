'use client';

import { useCallback, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import EquiTaskMark from './EquiTaskMark';

export default function LandingLoader({ onComplete }: { onComplete: () => void }) {
  const prefersReducedMotion = useReducedMotion();
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const completeOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      completeOnce();
      return;
    }

    const fallbackTimer = window.setTimeout(completeOnce, 800);
    return () => window.clearTimeout(fallbackTimer);
  }, [prefersReducedMotion, completeOnce]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center"
    >
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        onAnimationComplete={completeOnce}
        className="h-[2px] w-full origin-left bg-[#D94814]"
      />
      <motion.div
        initial={{ opacity: 0.6, scale: 0.94 }}
        animate={{ opacity: [0.6, 1, 0.75], scale: [0.94, 1.04, 1] }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white/90 px-3 py-1.5 shadow-sm backdrop-blur-md"
      >
        <EquiTaskMark size={20} />
        <span className="font-mono text-[11px] font-medium tracking-tight text-[#52525B]">
          CALIBRATING STUDIO
        </span>
      </motion.div>
    </motion.div>
  );
}
