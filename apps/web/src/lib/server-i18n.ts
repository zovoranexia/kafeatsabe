import { notFound } from 'next/navigation';
import { isLocale, translate, type Locale } from '@kafe/shared';
import { getBootstrap } from './content';

/** Validates the [locale] segment and returns the data + translator every server page needs. */
export async function getPageContext(localeParam: string) {
  if (!isLocale(localeParam)) notFound();
  const locale: Locale = localeParam;
  const boot = await getBootstrap(locale);
  const t = (key: string, vars?: Record<string, string | number>) => translate(boot.dictionary, key, vars);
  return { locale, boot, t };
}

export const href = (locale: Locale, path = '') => `/${locale}${path === '/' ? '' : path}`;
