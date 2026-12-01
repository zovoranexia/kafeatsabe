export * from './locales';
export * from './timezone';
export * from './permissions';
export * from './content';

export const SITE = {
  name: 'Kafe Atsabe',
  address: 'Rua Presidente Nicolau Lobato, Dili, Timor-Leste',
  phone: '+670 7700 7259',
  whatsapp: '+67077007259',
  email: 'cafeatsabe@gmail.com',
  facebook: 'https://www.facebook.com/',
  currency: 'USD',
  currencySymbol: '$',
  founded: 2017,
} as const;

/** Colours used across the site; `creamEdge` may be overridden by the extracted frames manifest. */
export const BRAND_COLORS = {
  cream: '#F4EDE3',
  espresso: '#2A1B14',
  terracotta: '#A85537',
  gold: '#C59B5F',
} as const;

export interface FramesManifest {
  totalFrames: number;
  desktop: { width: number; height: number; dir: string };
  mobile: { width: number; height: number; dir: string };
  /** Auto-detected corner/edge colour of the video, e.g. "#F4EDE3" — used to blend the canvas into the page. */
  backgroundColor: string;
  fps: number;
  extension: 'webp';
  pad: number;
}
