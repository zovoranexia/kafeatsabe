import type { Metadata } from 'next';
import { PageHero, money } from '@/components/sections';
import { getMenu } from '@/lib/content';
import { getPageContext } from '@/lib/server-i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { t } = await getPageContext((await params).locale);
  return { title: t('nav.menu'), alternates: { canonical: `/${(await params).locale}/menu` } };
}

export default async function MenuPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t } = await getPageContext((await params).locale);
  const menu = await getMenu(locale);

  return (
    <>
      <PageHero eyebrow="USD ($)" title={t('menu.title')} lead={t('menu.lead')} />
      <div className="section space-y-16 pb-10">
        {menu
          .filter((c) => c.items.length)
          .map((c) => (
            <section key={c.id} aria-labelledby={`cat-${c.slug}`}>
              <h2 id={`cat-${c.slug}`} className="border-b border-espresso/20 pb-3 font-display text-3xl font-semibold">
                {c.name}
              </h2>
              <ul className="mt-2 divide-y divide-espresso/10">
                {c.items.map((i) => (
                  <li key={i.id} className={`flex items-start justify-between gap-6 py-5 ${i.isAvailable ? '' : 'opacity-50'}`}>
                    <div>
                      <h3 className="font-display text-xl font-semibold leading-tight">{i.name}</h3>
                      {i.description && <p className="mt-1 max-w-xl text-sm leading-relaxed text-espresso-soft">{i.description}</p>}
                      {!i.isAvailable && <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-terracotta">{t('menu.unavailable')}</p>}
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-terracotta">{money(i.price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </>
  );
}
