import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { PageHero } from '@/components/sections';
import { getPageContext } from '@/lib/server-i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { t } = await getPageContext((await params).locale);
  return { title: t('nav.contact'), alternates: { canonical: `/${(await params).locale}/contact` } };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { boot, t } = await getPageContext((await params).locale);
  const c = boot.site.contact ?? {};
  return (
    <>
      <PageHero eyebrow={t('nav.contact')} title={t('contact.title')} lead={t('contact.lead')} />
      <section className="section grid gap-10 pb-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <aside className="space-y-6 text-espresso-soft">
          {c.address && (
            <div>
              <p className="eyebrow">{t('find.address')}</p>
              <p className="mt-2">{c.address}</p>
            </div>
          )}
          {c.phone && (
            <div>
              <p className="eyebrow">{t('form.phone')}</p>
              <p className="mt-2"><a className="hover:text-terracotta" href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</a></p>
            </div>
          )}
          {c.email && (
            <div>
              <p className="eyebrow">{t('form.email')}</p>
              <p className="mt-2"><a className="hover:text-terracotta" href={`mailto:${c.email}`}>{c.email}</a></p>
            </div>
          )}
          <div>
            <p className="eyebrow">{t('footer.hours')}</p>
            <p className="mt-2">{t('status.hours')}</p>
          </div>
        </aside>
        <div className="rounded-3xl border border-espresso/12 bg-white/40 p-6 sm:p-9">
          <ContactForm />
        </div>
      </section>
    </>
  );
}
