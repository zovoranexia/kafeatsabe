import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES, LOCALE_CODES, LOCALE_MAP, isLocale } from '@kafe/shared';
import '../globals.css';
import { BackToTop } from '@/components/BackToTop';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { SmoothScroll } from '@/components/SmoothScroll';
import { fontVariables } from '@/lib/fonts';
import { getBootstrap, getStageConfig } from '@/lib/content';
import { I18nProvider } from '@/lib/i18n';
import { getPageContext } from '@/lib/server-i18n';

export const dynamicParams = false;
export const generateStaticParams = () => LOCALE_CODES.map((locale) => ({ locale }));

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const boot = await getBootstrap(locale);
  return {
    metadataBase: new URL(SITE_URL),
    icons: {
      icon: [{ url: '/brand/favicon-64.png', sizes: '64x64', type: 'image/png' }, { url: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' }],
      apple: '/brand/apple-touch-icon.png',
    },
    title: { default: 'Kafe Atsabe — Original Timor-Leste Specialty Coffee', template: '%s · Kafe Atsabe' },
    description: boot.dictionary['meta.description'],
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(LOCALES.map((l) => [l.bcp47, `/${l.code}`])),
    },
    openGraph: {
      type: 'website',
      siteName: 'Kafe Atsabe',
      locale: LOCALE_MAP[locale].bcp47.replace('-', '_'),
      description: boot.dictionary['meta.description'],
      images: [{ url: '/brand/logo-512.webp', width: 512, height: 512, alt: 'Kafe Atsabe' }],
    },
  };
}

export const viewport: Viewport = { themeColor: '#2A1B14', width: 'device-width', initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const { locale, boot, t } = await getPageContext(raw);
  const stage = await getStageConfig(boot.site.frames);
  const meta = LOCALE_MAP[locale];

  return (
    <html
      lang={meta.bcp47}
      data-script={meta.script}
      className={fontVariables}
      style={{ ['--stage-bg' as string]: stage.backgroundColor }}
    >
      <body className="min-h-screen antialiased">
        <I18nProvider locale={locale} dict={boot.dictionary}>
          <SmoothScroll>
            <Navbar />
            <main id="main">{children}</main>
            <Footer locale={locale} boot={boot} t={t} />
            <BackToTop />
          </SmoothScroll>
        </I18nProvider>
      </body>
    </html>
  );
}
