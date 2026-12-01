import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { PageHero } from '@/components/sections';
import { getServices } from '@/lib/content';
import { getPageContext } from '@/lib/server-i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { t } = await getPageContext((await params).locale);
  return { title: t('nav.business'), alternates: { canonical: `/${(await params).locale}/business` } };
}

export default async function BusinessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t } = await getPageContext((await params).locale);
  const services = await getServices(locale);

  return (
    <>
      <PageHero eyebrow={t('nav.business')} title={t('business.title')} lead={t('business.lead')} />

      <section className="section py-10">
        <ul className="grid gap-5 md:grid-cols-3">
          {services.map((s, i) => (
            <li key={s.id} className="flex flex-col rounded-3xl border border-espresso/12 bg-white/40 p-8">
              <span className="font-display text-4xl font-semibold text-gold">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="mt-4 font-display text-2xl font-semibold leading-tight">{s.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso-soft">{s.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="inquiry" className="section grid gap-10 py-16 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <h2 className="font-display text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-tight">{t('business.cta')}</h2>
          <p className="mt-4 text-espresso-soft">{t('contact.lead')}</p>
        </div>
        <div className="rounded-3xl border border-espresso/12 bg-white/40 p-6 sm:p-9">
          <ContactForm defaultType="EXPORT" />
        </div>
      </section>
    </>
  );
}
