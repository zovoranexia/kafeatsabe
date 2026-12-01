import type { MetadataRoute } from 'next';
import { LOCALES } from '@kafe/shared';
import { NAV_LINKS } from '@/lib/nav';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export default function sitemap(): MetadataRoute.Sitemap {
  return NAV_LINKS.flatMap((l) =>
    LOCALES.map((loc) => ({
      url: `${SITE_URL}/${loc.code}${l.path}`,
      changeFrequency: 'weekly' as const,
      priority: l.path === '' ? 1 : 0.7,
      alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x.bcp47, `${SITE_URL}/${x.code}${l.path}`])) },
    })),
  );
}
