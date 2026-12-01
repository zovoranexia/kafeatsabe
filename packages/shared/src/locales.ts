export const LOCALE_CODES = [
  'en', 'tet', 'pt', 'id', 'ms', 'fil', 'km', 'my', 'th', 'lo', 'vi', 'ko', 'ja',
] as const;

export type Locale = (typeof LOCALE_CODES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export interface LocaleMeta {
  code: Locale;
  /** English name */
  name: string;
  /** Name in its own language, shown in the switcher */
  nativeName: string;
  /** ISO 3166-1 alpha-2 code of the SVG flag (flag-icons / /flags/*.svg) */
  flag: string;
  /** Short label shown next to the flag */
  short: string;
  /** BCP-47 tag used for Intl formatting and <html lang> */
  bcp47: string;
  /** Script family, used to choose the web font */
  script: 'latin' | 'khmer' | 'myanmar' | 'thai' | 'lao' | 'korean' | 'japanese';
}

export const LOCALES: readonly LocaleMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: 'gb', short: 'EN', bcp47: 'en-GB', script: 'latin' },
  { code: 'tet', name: 'Tetum', nativeName: 'Tetun', flag: 'tl', short: 'TET', bcp47: 'tet', script: 'latin' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: 'pt', short: 'PT', bcp47: 'pt-PT', script: 'latin' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: 'id', short: 'ID', bcp47: 'id-ID', script: 'latin' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', flag: 'my', short: 'MS', bcp47: 'ms-MY', script: 'latin' },
  { code: 'fil', name: 'Filipino', nativeName: 'Filipino', flag: 'ph', short: 'FIL', bcp47: 'fil-PH', script: 'latin' },
  { code: 'km', name: 'Khmer', nativeName: 'ភាសាខ្មែរ', flag: 'kh', short: 'KM', bcp47: 'km-KH', script: 'khmer' },
  { code: 'my', name: 'Burmese', nativeName: 'မြန်မာဘာသာ', flag: 'mm', short: 'MY', bcp47: 'my-MM', script: 'myanmar' },
  { code: 'th', name: 'Thai', nativeName: 'ภาษาไทย', flag: 'th', short: 'TH', bcp47: 'th-TH', script: 'thai' },
  { code: 'lo', name: 'Lao', nativeName: 'ພາສາລາວ', flag: 'la', short: 'LO', bcp47: 'lo-LA', script: 'lao' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: 'vn', short: 'VI', bcp47: 'vi-VN', script: 'latin' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: 'kr', short: 'KO', bcp47: 'ko-KR', script: 'korean' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: 'jp', short: 'JA', bcp47: 'ja-JP', script: 'japanese' },
];

export const LOCALE_MAP: Record<Locale, LocaleMeta> = Object.fromEntries(
  LOCALES.map((l) => [l.code, l]),
) as Record<Locale, LocaleMeta>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALE_CODES as readonly string[]).includes(value);
}

/** Coerce any string to a supported locale, falling back to English. */
export function toLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** A map of locale -> text. Only `en` is guaranteed; others fall back to it. */
export type LocalizedText = Partial<Record<Locale, string>> & { en?: string };

export function pickLocalized(value: LocalizedText | null | undefined, locale: Locale): string {
  if (!value) return '';
  return value[locale] || value.en || Object.values(value).find(Boolean) || '';
}
