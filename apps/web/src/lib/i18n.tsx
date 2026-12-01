'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { translate, type Locale } from '@kafe/shared';

interface I18nValue {
  locale: Locale;
  dict: Record<string, string>;
}

const Ctx = createContext<I18nValue | null>(null);

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Record<string, string>; children: ReactNode }) {
  const value = useMemo(() => ({ locale, dict }), [locale, dict]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useI18n must be used inside <I18nProvider>');
  return v;
}

/** Client-side translator: t('nav.home'), t('status.closesAt', { time: '22:00' }). */
export function useT() {
  const { dict, locale } = useI18n();
  return useMemo(() => {
    const t = (key: string, vars?: Record<string, string | number>) => translate(dict, key, vars);
    return Object.assign(t, { locale });
  }, [dict, locale]);
}
