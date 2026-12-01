import type { Metadata } from 'next';
import { formatDiliDate, formatDiliTime } from '@kafe/shared';
import { PageHero } from '@/components/sections';
import { getEvents } from '@/lib/content';
import { getPageContext } from '@/lib/server-i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { t } = await getPageContext((await params).locale);
  return { title: t('nav.events'), alternates: { canonical: `/${(await params).locale}/events` } };
}

export default async function EventsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t } = await getPageContext((await params).locale);
  const events = await getEvents(locale);

  return (
    <>
      <PageHero eyebrow={t('events.upcoming')} title={t('events.title')} lead={t('events.lead')} />
      <section className="section pb-10">
        {events.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-espresso/25 p-10 text-center text-espresso-soft">{t('events.empty')}</p>
        ) : (
          <ul className="divide-y divide-espresso/12 border-y border-espresso/12">
            {events.map((e) => (
              <li key={e.id} className="grid gap-4 py-8 md:grid-cols-[14rem_1fr] md:gap-10">
                <div>
                  {/* all event times are shown in Dili time (Asia/Dili) regardless of the visitor's timezone */}
                  <p className="font-display text-2xl font-semibold text-terracotta">{formatDiliDate(e.startsAt, locale)}</p>
                  <p className="mt-1 text-sm font-medium text-espresso-soft">
                    {formatDiliTime(e.startsAt, locale)}
                    {e.endsAt ? ` – ${formatDiliTime(e.endsAt, locale)}` : ''}
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-3xl font-semibold leading-tight">{e.title}</h2>
                  {e.venue && <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold">{e.venue}</p>}
                  {e.description && <p className="mt-3 max-w-2xl leading-relaxed text-espresso-soft">{e.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6 text-xs text-espresso/55">{t('events.timezone')}</p>
      </section>
    </>
  );
}
