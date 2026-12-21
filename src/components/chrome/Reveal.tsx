'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { usePrefs } from '@/lib/prefs';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'section';
}

/** Blur-to-visible entrance when the element scrolls into view. */
export default function Reveal({ children, delay = 0, className, as = 'div' }: RevealProps) {
  const osReduce = useReducedMotion();
  const { reduceMotion } = usePrefs();
  const Comp = as === 'section' ? motion.section : motion.div;

  if (osReduce || reduceMotion) {
    return <Comp className={className}>{children}</Comp>;
  }

  return (
    <Comp
      initial={{ opacity: 0, y: 28, filter: 'blur(14px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </Comp>
  );
}
