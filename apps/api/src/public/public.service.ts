import { Injectable } from '@nestjs/common';
import {
  DEFAULT_LOCALE,
  getDictionary,
  pickLocalized,
  scrollScenes,
  UI_DICTIONARIES,
  type UiKey,
  type Locale,
  type LocalizedText,
  type SceneContent,
} from '@kafe/shared';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

export const PUBLIC_CACHE_PREFIX = 'pub:';
const TTL = 300;

const loc = (v: unknown, locale: Locale) => pickLocalized(v as LocalizedText | null, locale);

@Injectable()
export class PublicService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  /** UI dictionary: bundled defaults ← English ← DB overrides for the locale (admin edits). Cached in Redis. */
  dictionary(locale: Locale) {
    return this.redis.cached(`${PUBLIC_CACHE_PREFIX}i18n:${locale}`, TTL, async () => {
      const rows = await this.prisma.uiTranslation.findMany({
        where: { locale: { in: [locale, DEFAULT_LOCALE] } },
      });
      const en: Record<string, string> = {};
      const own: Record<string, string> = {};
      for (const r of rows) (r.locale === locale ? own : en)[r.key] = r.value;
      // Priority per key: DB[locale] → bundled[locale] → DB[en] → bundled[en]; blanks are skipped.
      const dict: Record<string, string> = getDictionary(DEFAULT_LOCALE, en);
      if (locale !== DEFAULT_LOCALE) {
        for (const [k, v] of Object.entries(getDictionary(locale))) if (UI_DICTIONARIES[locale][k as UiKey]) dict[k] = v;
      }
      for (const [k, v] of Object.entries(own)) if (v) dict[k] = v;
      return dict;
    });
  }

  /** Active scenes in order; each scene falls back to English content when a locale row is missing. */
  scenes(locale: Locale) {
    return this.redis.cached(`${PUBLIC_CACHE_PREFIX}scenes:${locale}`, TTL, async (): Promise<SceneContent[]> => {
      const rows = await this.prisma.scrollScene.findMany({
        where: { isActive: true },
        orderBy: { sceneOrder: 'asc' },
        include: { translations: { where: { locale: { in: [locale, DEFAULT_LOCALE] } } } },
      });
      if (!rows.length) return scrollScenes[locale] ?? scrollScenes[DEFAULT_LOCALE];
      return rows.map((s) => {
        const t = s.translations.find((x) => x.locale === locale) ?? s.translations.find((x) => x.locale === DEFAULT_LOCALE);
        return {
          sceneOrder: s.sceneOrder,
          startPercent: s.startPercent,
          endPercent: s.endPercent,
          alignment: s.alignment.toLowerCase() as SceneContent['alignment'],
          eyebrow: '',
          ...((t?.content as object) ?? {}),
        } as SceneContent;
      });
    });
  }

  async site() {
    const rows = await this.prisma.siteSetting.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }

  async locations(locale: Locale) {
    const rows = await this.prisma.location.findMany({
      where: { isActive: true },
      orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
    });
    return rows.map((l) => ({
      id: l.id,
      slug: l.slug,
      name: loc(l.name, locale),
      address: l.address,
      city: l.city,
      country: l.country,
      phone: l.phone,
      whatsapp: l.whatsapp,
      email: l.email,
      latitude: l.latitude,
      longitude: l.longitude,
      mapUrl: l.mapUrl,
      hoursNote: loc(l.hoursNote, locale),
      isPrimary: l.isPrimary,
    }));
  }

  async menu(locale: Locale) {
    const cats = await this.prisma.menuCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });
    return cats.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: loc(c.name, locale),
      items: c.items.map((i) => ({
        id: i.id,
        slug: i.slug,
        name: loc(i.name, locale),
        description: loc(i.description, locale),
        price: Number(i.price),
        imageUrl: i.imageUrl,
        isAvailable: i.isAvailable,
        isFeatured: i.isFeatured,
      })),
    }));
  }

  async events(locale: Locale) {
    // Show events that haven't ended yet. Timestamps are UTC ISO strings; clients format in Asia/Dili.
    const now = new Date();
    const rows = await this.prisma.event.findMany({
      where: { isPublished: true, OR: [{ endsAt: { gte: now } }, { endsAt: null, startsAt: { gte: new Date(now.getTime() - 6 * 3600_000) } }] },
      orderBy: { startsAt: 'asc' },
    });
    return rows.map((e) => ({
      id: e.id,
      slug: e.slug,
      title: loc(e.title, locale),
      description: loc(e.description, locale),
      startsAt: e.startsAt.toISOString(),
      endsAt: e.endsAt?.toISOString() ?? null,
      venue: e.venue,
      imageUrl: e.imageUrl,
    }));
  }

  async services(locale: Locale) {
    const rows = await this.prisma.businessService.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    return rows.map((s) => ({
      id: s.id,
      slug: s.slug,
      title: loc(s.title, locale),
      description: loc(s.description, locale),
      icon: s.icon,
    }));
  }

  async bootstrap(locale: Locale) {
    const [dictionary, scenes, site, locations] = await Promise.all([
      this.dictionary(locale),
      this.scenes(locale),
      this.site(),
      this.locations(locale),
    ]);
    return { locale, dictionary, scenes, site, locations };
  }
}
