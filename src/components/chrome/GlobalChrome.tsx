'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { initPrefs, usePrefs } from '@/lib/prefs';
import A11yPanel from './A11yPanel';
import CookieConsent from './CookieConsent';
import CustomCursor from './CustomCursor';
import HelpDesk from './HelpDesk';
import Overlays from './Overlays';
import GridBackground from '@/components/ui/GridBackground';

const TEXT_SCALE = [100, 112.5, 125, 140];

/** Applies preferences to <html> and renders site-wide decorative + floating UI. */
export default function GlobalChrome() {
  const prefs = usePrefs();
  const pathname = usePathname();
  const lift = pathname.startsWith('/dashboard');
  const hideFabs = pathname.startsWith('/onboarding');

  useEffect(() => {
    initPrefs();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = prefs.lang;
    root.style.fontSize = `${TEXT_SCALE[prefs.textStep]}%`;
    root.dataset.theme = prefs.theme;
    root.dataset.reduceMotion = String(prefs.reduceMotion);
    root.dataset.contrast = prefs.highContrast ? 'high' : 'normal';
    root.dataset.underline = String(prefs.underlineLinks);
    root.dataset.spacing = String(prefs.readableSpacing);
  }, [prefs]);

  return (
    <>
      <GridBackground />
      <CustomCursor />
      {hideFabs ? null : (
        <>
          <A11yPanel lift={lift} />
          <HelpDesk lift={lift} />
        </>
      )}
      <CookieConsent />
      <Overlays />
    </>
  );
}
