import type { Metadata } from 'next';
import { PageHero, Pillars, Vision } from '@/components/sections';
import { getPageContext } from '@/lib/server-i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { t } = await getPageContext((await params).locale);
  return { title: t('nav.about'), alternates: { canonical: `/${(await params).locale}/about` } };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { t } = await getPageContext((await params).locale);
  return (
    <>
      <PageHero eyebrow={t('about.eyebrow')} title={t('about.title')} lead={t('about.story')} />
      <div className="py-10">
        <Vision t={t} />
      </div>
      <Pillars t={t} />
    </>
  );
}
