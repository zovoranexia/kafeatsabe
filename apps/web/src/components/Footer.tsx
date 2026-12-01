import Link from 'next/link';
import type { Locale } from '@kafe/shared';
import type { Bootstrap } from '@/lib/content';
import { NAV_LINKS } from '@/lib/nav';
import { Logo } from './Logo';

export function Footer({ locale, boot, t }: { locale: Locale; boot: Bootstrap; t: (k: string, v?: Record<string, string | number>) => string }) {
  const contact = boot.site.contact ?? {};
  const primary = boot.locations.find((l) => l.isPrimary) ?? boot.locations[0];
  const address = primary ? `${primary.address}, ${primary.city}, ${primary.country}` : contact.address;
  const facebook = boot.site.social?.facebook;

  return (
    <footer className="mt-24 bg-espresso text-cream/85">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
        <div>
          <Logo size={72} className="mb-4 ring-2 ring-cream/20" />
          <p className="font-display text-3xl font-semibold text-cream">
            Kafe <span className="text-gold">Atsabe</span>
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">{t('footer.tagline')}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="eyebrow !text-gold">{t('footer.explore')}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.key}>
                <Link href={`/${locale}${l.path}`} className="transition hover:text-gold">
                  {t(l.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="eyebrow !text-gold">{t('footer.visit')}</h2>
          <address className="mt-4 space-y-2 text-sm not-italic leading-relaxed">
            <p>{address}</p>
            {contact.phone && (
              <p>
                <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="hover:text-gold">
                  {contact.phone}
                </a>
              </p>
            )}
            {contact.email && (
              <p>
                <a href={`mailto:${contact.email}`} className="hover:text-gold">
                  {contact.email}
                </a>
              </p>
            )}
          </address>
          <h2 className="eyebrow mt-6 !text-gold">{t('footer.hours')}</h2>
          <p className="mt-2 text-sm">{t('status.hours')}</p>
        </div>

        <div>
          <h2 className="eyebrow !text-gold">{t('footer.follow')}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {facebook && (
              <li>
                <a href={facebook} target="_blank" rel="noopener noreferrer" className="transition hover:text-gold">
                  Facebook · Kafe Atsabe
                </a>
              </li>
            )}
            {contact.whatsapp && (
              <li>
                <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="transition hover:text-gold">
                  WhatsApp
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10 py-6 text-center text-xs text-cream/50">{t('footer.rights', { year: new Date().getFullYear() })}</div>
    </footer>
  );
}
