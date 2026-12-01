import 'server-only';
import { cache } from 'react';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  BRAND_COLORS,
  SITE,
  getDictionary,
  scrollScenes,
  type FramesManifest,
  type Locale,
  type SceneContent,
} from '@kafe/shared';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';

export interface PublicLocation {
  id: string;
  slug: string;
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  latitude: number | null;
  longitude: number | null;
  mapUrl: string | null;
  hoursNote: string;
  isPrimary: boolean;
}

export interface FramesSettings {
  enabled?: boolean;
  backgroundColor?: string | null;
  scrollHeightVh?: number;
}

export interface SiteSettings {
  contact?: { address?: string; phone?: string; whatsapp?: string; email?: string };
  social?: { facebook?: string; instagram?: string };
  frames?: FramesSettings;
}

export interface Bootstrap {
  locale: Locale;
  dictionary: Record<string, string>;
  scenes: SceneContent[];
  site: SiteSettings;
  locations: PublicLocation[];
}

async function api<T>(pathAndQuery: string, fallback: T, revalidate = 60): Promise<T> {
  try {
    const res = await fetch(`${API}/api/v1${pathAndQuery}`, { next: { revalidate } });
    if (!res.ok) throw new Error(`${res.status}`);
    return (await res.json()) as T;
  } catch (e) {
    // The site must still render if the API is down: fall back to the bundled content.
    if (process.env.NODE_ENV !== 'production') console.warn(`[api] ${pathAndQuery} failed (${(e as Error).message}) — using bundled content`);
    return fallback;
  }
}

/** One cached round-trip per request: dictionary + scenes + settings + locations. */
export const getBootstrap = cache(async (locale: Locale): Promise<Bootstrap> => {
  const fallback: Bootstrap = {
    locale,
    dictionary: getDictionary(locale),
    scenes: scrollScenes[locale],
    site: { contact: { address: SITE.address, phone: SITE.phone, whatsapp: SITE.whatsapp, email: SITE.email } },
    locations: [],
  };
  return api<Bootstrap>(`/public/bootstrap?locale=${locale}`, fallback);
});

export interface MenuCategory {
  id: string;
  slug: string;
  name: string;
  items: { id: string; slug: string; name: string; description: string; price: number; imageUrl: string | null; isAvailable: boolean; isFeatured: boolean }[];
}
export interface PublicEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string | null;
  venue: string | null;
  imageUrl: string | null;
}
export interface PublicService {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string | null;
}

export const getMenu = (locale: Locale) => api<MenuCategory[]>(`/public/menu?locale=${locale}`, []);
export const getEvents = (locale: Locale) => api<PublicEvent[]>(`/public/events?locale=${locale}`, [], 30);
export const getServices = (locale: Locale) => api<PublicService[]>(`/public/services?locale=${locale}`, []);

export interface StageConfig {
  manifest: FramesManifest;
  backgroundColor: string;
  heightVh: number;
  enabled: boolean;
}

const DEFAULT_MANIFEST: FramesManifest = {
  totalFrames: 200,
  desktop: { width: 1280, height: 720, dir: '/frames/desktop' },
  mobile: { width: 720, height: 406, dir: '/frames/mobile' },
  backgroundColor: BRAND_COLORS.cream,
  fps: 6.66,
  extension: 'webp',
  pad: 4,
};

/** frames-manifest.json (written by `npm run frames`) merged with the admin's scroll-stage overrides. */
export const getStageConfig = cache(async (settings?: FramesSettings): Promise<StageConfig> => {
  let manifest = DEFAULT_MANIFEST;
  try {
    const raw = await readFile(path.join(process.cwd(), 'public/frames/frames-manifest.json'), 'utf8');
    manifest = { ...DEFAULT_MANIFEST, ...(JSON.parse(raw) as FramesManifest) };
  } catch {
    /* frames not generated yet — the stage falls back to the static hero */
    return { manifest: { ...DEFAULT_MANIFEST, totalFrames: 0 }, backgroundColor: BRAND_COLORS.cream, heightVh: 550, enabled: false };
  }
  const override = settings?.backgroundColor;
  return {
    manifest,
    backgroundColor: override && /^#[0-9a-f]{6}$/i.test(override) ? override : manifest.backgroundColor || BRAND_COLORS.cream,
    heightVh: settings?.scrollHeightVh ?? 550,
    enabled: settings?.enabled !== false,
  };
});
