'use client';

import { translate } from '@/lib/i18n';
import { usePrefs } from '@/lib/prefs';

export function useT() {
  const { lang } = usePrefs();
  return (key: string) => translate(lang, key);
}
