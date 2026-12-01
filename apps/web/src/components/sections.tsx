import Link from 'next/link';
import type { Locale } from '@kafe/shared';
import type { MenuCategory, PublicLocation } from '@/lib/content';
import { OpenStatus } from './OpenStatus';

export type T = (key: string, vars?: Record<string, string | number>) => string;

export function PageHero({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <header className="section pb-10 pt-32 sm:pt-40">
      {eyebrow && <p className="eyebrow rise">{eyebrow}</p>}
      <h1 className="rise mt-4 max-w-4xl font-display text-[clamp(2.6rem,6.5vw,5.5rem)] font-semibold leading-[0.98] tracking-tight [animation-delay:80ms]">
        {title}
      </h1>
      {lead && <p className="rise mt-6 max-w-2xl text-base leading-relaxed text-espresso-soft sm:text-lg [animation-delay:160ms]">{lead}</p>}
    </header>
  );
}

export function Story({ t }: { t: T }) {
  return (
    <section className="section grid gap-10 py-20 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
      <div>
        <p className="eyebrow">{t('home.storyEyebrow')}</p>
        <h2 className="mt-4 font-display text-[clamp(2.1rem,4.4vw,3.8rem)] font-semibold leading-[1.02] tracking-tight">{t('about.title')}</h2>
      </div>
      <p className="text-base leading-[1.85] text-espresso-soft sm:text-lg">{t('about.story')}</p>
    </section>
  );
}

export function Vision({ t }: { t: T }) {
  return (
    <section className="mx-4 rounded-[2rem] bg-espresso px-6 py-16 text-cream sm:mx-8 sm:px-12 sm:py-20">
      <div className="mx-auto max-w-4xl text-center">
        <p className="eyebrow !text-gold">{t('about.eyebrow')}</p>
        <h2 className="mt-4 font-display text-[clamp(2rem,4.6vw,3.8rem)] font-semibold leading-tight">{t('about.visionTitle')}</h2>
        <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-cream/75 sm:text-lg">{t('about.vision')}</p>
      </div>
    </section>
  );
}

export function Pillars({ t }: { t: T }) {
  return (
    <section className="section py-20">
      <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-semibold tracking-tight">{t('about.driveTitle')}</h2>
      <ol className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-espresso/12 bg-espresso/12 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <li key={n} className="bg-cream p-7 transition hover:bg-white/50 sm:p-9">
            <span className="font-display text-4xl font-semibold text-gold">{String(n).padStart(2, '0')}</span>
            <h3 className="mt-4 font-display text-2xl font-semibold leading-tight">{t(`about.pillar${n}.title`)}</h3>
            <p className="mt-3 text-sm leading-relaxed text-espresso-soft">{t(`about.pillar${n}.body`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export const money = (n: number) => `$${n.toFixed(2)}`;

export function FeaturedMenu({ menu, locale, t }: { menu: MenuCategory[]; locale: Locale; t: T }) {
  const items = menu.flatMap((c) => c.items).filter((i) => i.isFeatured && i.isAvailable).slice(0, 4);
  if (!items.length) return null;
  return (
    <section className="section py-20">
      <div className="flex items-end justify-between gap-6">
        <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-semibold tracking-tight">{t('home.highlights')}</h2>
        <Link href={`/${locale}/menu`} className="shrink-0 text-sm font-semibold text-terracotta underline-offset-4 hover:underline">
          {t('common.viewAll')} →
        </Link>
      </div>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((i) => (
          <li key={i.id} className="flex flex-col rounded-3xl border border-espresso/12 bg-white/40 p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-2xl font-semibold leading-tight">{i.name}</h3>
              <span className="font-semibold text-terracotta">{money(i.price)}</span>
            </div>
            {i.description && <p className="mt-3 text-sm leading-relaxed text-espresso-soft">{i.description}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PartnerCta({ locale, t }: { locale: Locale; t: T }) {
  return (
    <section className="section py-10">
      <div className="grid items-center gap-8 rounded-[2rem] border border-espresso/15 bg-white/40 p-8 sm:p-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-tight">{t('home.partnerTitle')}</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-espresso-soft">{t('home.partnerBody')}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link href={`/${locale}/business`} className="btn btn-primary">{t('nav.business')}</Link>
          <Link href={`/${locale}/contact`} className="btn btn-ghost">{t('nav.contact')}</Link>
        </div>
      </div>
    </section>
  );
}

export function VisitCard({ location, locale, t }: { location?: PublicLocation; locale: Locale; t: T }) {
  const address = location ? `${location.address}, ${location.city}, ${location.country}` : 'Rua Presidente Nicolau Lobato, Dili, Timor-Leste';
  return (
    <section className="section py-16">
      <div className="grid gap-8 rounded-[2rem] bg-espresso p-8 text-cream sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <div>
          <p className="eyebrow !text-gold">{t('nav.find')}</p>
          <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-tight">{t('home.visitTitle')}</h2>
          <p className="mt-4 text-cream/75">{address}</p>
          <p className="mt-1 text-sm text-cream/60">{t('status.hours')}</p>
        </div>
        <div className="flex flex-col items-start gap-4 lg:items-end">
          <OpenStatus />
          <Link href={`/${locale}/find-us`} className="btn bg-gold text-espresso hover:bg-cream">{t('nav.find')} →</Link>
        </div>
      </div>
    </section>
  );
}
