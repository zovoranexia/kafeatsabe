import type { Locale } from '../locales';

export type SceneAlignment = 'split' | 'left' | 'right' | 'center';

export interface SceneCard {
  label: string;
  value: string;
  detail: string;
}

export interface SceneCta {
  label: string;
  href: string;
}

/** One scroll scene in one language. Which optional fields exist depends on `alignment`. */
export interface SceneContent {
  sceneOrder: number;
  startPercent: number;
  endPercent: number;
  alignment: SceneAlignment;
  eyebrow: string;
  title?: string;
  titleLeft?: string;
  titleRight?: string;
  subtitle?: string;
  body?: string;
  metadata?: string;
  scrollCue?: string;
  cards?: SceneCard[];
  primaryCta?: SceneCta;
  secondaryCta?: SceneCta;
  infoBar?: string;
}

export type ScrollScenesByLocale = Record<Locale, SceneContent[]>;
