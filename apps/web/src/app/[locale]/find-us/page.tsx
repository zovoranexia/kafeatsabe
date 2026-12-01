import type { Metadata } from 'next';
import { SITE } from '@kafe/shared';
import { OpenStatus } from '@/components/OpenStatus';
import { PageHero } from '@/components/sections';
import { getPageContext } from '@/lib/server-i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { t } = await getPageContext((await params).locale);
  return { title: t('nav.find'), alternates: { canonical: `/${(await params).locale}/find-us` } };
}

export default async function FindUsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { boot, t } = await getPageContext((await params).locale);
  const contact = boot.site.contact ?? {};
  const locations = boot.locations.length
    ? boot.locations
    : [
        {
          id: 'default',
          slug: 'dili',
          name: 'Kafe Atsabe — Dili',
          address: 'Rua Presidente Nicolau Lobato',
          city: 'Dili',
          country: 'Timor-Leste',
          phone: contact.phone ?? SITE.phone,
          whatsapp: contact.whatsapp ?? SITE.whatsapp,
          email: contact.email ?? SITE.email,
          latitude: null,
          longitude: null,
          mapUrl: null,
          hoursNote: t('status.hours'),
          isPrimary: true,
        },
      ];

  return (
    <>
      <PageHero eyebrow={t('find.address')} title={t('find.title')} lead={t('find.lead')} />
      <section className="section space-y-10 pb-10">
        {locations.map((l) => {
          const query = encodeURIComponent(l.latitude && l.longitude ? `${l.latitude},${l.longitude}` : `${l.address}, ${l.city}, ${l.country}`);
          return (
            <article key={l.id} className="grid overflow-hidden rounded-[2rem] border border-espresso/12 bg-white/40 lg:grid-cols-[1fr_1.3fr]">
              <div className="p-8 sm:p-10">
                <OpenStatus />
                <h2 className="mt-5 font-display text-3xl font-semibold leading-tight">{l.name}</h2>
                <address className="mt-4 space-y-1.5 not-italic leading-relaxed text-espresso-soft">
                  <p>{l.address}</p>
                  <p>{l.city}, {l.country}</p>
                  {l.phone && <p><a className="hover:text-terracotta" href={`tel:${l.phone.replace(/\s/g, '')}`}>{l.phone}</a></p>}
                  {l.email && <p><a className="hover:text-terracotta" href={`mailto:${l.email}`}>{l.email}</a></p>}
                </address>
                <p className="mt-5 text-sm font-medium">{l.hoursNote || t('status.hours')}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a className="btn btn-primary" target="_blank" rel="noopener noreferrer" href={l.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${query}`}>
                    {t('find.directions')} ↗
                  </a>
                  {l.whatsapp && (
                    <a className="btn btn-ghost" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${l.whatsapp.replace(/\D/g, '')}`}>
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
              <iframe
                title={l.name}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps?q=${query}&z=16&output=embed`}
                className="h-80 w-full border-0 lg:h-full lg:min-h-[26rem]"
              />
            </article>
          );
        })}
      </section>
    </>
  );
}
