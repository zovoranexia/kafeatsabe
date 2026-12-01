import { DEFAULT_LOCALE, type Locale } from '../locales';
import { en, type UiDictionary, type UiKey } from './ui/en';
import { tet } from './ui/tet';
import { pt } from './ui/pt';
import { id } from './ui/id';
import { ms } from './ui/ms';
import { fil } from './ui/fil';
import { km } from './ui/km';
import { my } from './ui/my';
import { th } from './ui/th';
import { lo } from './ui/lo';
import { vi } from './ui/vi';
import { ko } from './ui/ko';
import { ja } from './ui/ja';

export { scrollScenes } from './scenes';
export type { SceneContent, SceneCard, SceneCta, SceneAlignment, ScrollScenesByLocale } from './scene-types';
export type { UiDictionary, UiKey };

/** Bundled dictionaries — used to seed the database and as an offline fallback in the web app. */
export const UI_DICTIONARIES: Record<Locale, UiDictionary> = {
  en: en as unknown as UiDictionary,
  tet, pt, id, ms, fil, km, my, th, lo, vi, ko, ja,
};

/** Dictionary for a locale with any missing/blank key filled from English. */
export function getDictionary(locale: Locale, overrides?: Record<string, string>): Record<string, string> {
  const merged: Record<string, string> = { ...UI_DICTIONARIES[DEFAULT_LOCALE] };
  for (const [k, v] of Object.entries(UI_DICTIONARIES[locale] ?? {})) if (v) merged[k] = v;
  if (overrides) for (const [k, v] of Object.entries(overrides)) if (v) merged[k] = v;
  return merged;
}

/** Translate a key with `{placeholder}` interpolation; falls back to the key itself. */
export function translate(
  dict: Record<string, string>,
  key: UiKey | (string & {}),
  vars?: Record<string, string | number>,
): string {
  let text = dict[key] ?? UI_DICTIONARIES[DEFAULT_LOCALE][key as UiKey] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v));
  return text;
}
