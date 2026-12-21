'use client';

import { useEffect } from 'react';
import { usePrefs } from '@/lib/prefs';

/** Enables the SVG cursor set (arrow, hand, text I-beam) defined in globals.css. Fine pointers only. */
export default function CustomCursor() {
  const { customCursor } = usePrefs();
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const root = document.documentElement;
    root.classList.toggle('has-custom-cursor', fine && customCursor);
    return () => root.classList.remove('has-custom-cursor');
  }, [customCursor]);
  return null;
}
