'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { LOCALES, LOCALE_MAP } from '@kafe/shared';
import { Flag } from './Flag';
import { useI18n, useT } from '@/lib/i18n';

const SCRIPT_FONT: Record<string, string> = {
  khmer: 'var(--font-khmer)',
  myanmar: 'var(--font-myanmar)',
  thai: 'var(--font-thai)',
  lao: 'var(--font-lao)',
  korean: 'var(--font-kr)',
  japanese: 'var(--font-jp)',
};

export function LanguageSwitcher() {
  const { locale } = useI18n();
  const t = useT();
  const pathname = usePathname() ?? `/${locale}`;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = LOCALE_MAP[locale];
  const rest = pathname.split('/').slice(2).join('/'); // path after the locale segment

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`${t('nav.language')}: ${current.nativeName}`}
        className="flex items-center gap-2 rounded-full border border-espresso/20 bg-cream/60 px-3 py-1.5 text-xs font-semibold tracking-wider text-espresso transition hover:border-espresso/50"
      >
        <Flag locale={locale} />
        {current.short}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={`transition ${open ? 'rotate-180' : ''}`}>
          <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-3 w-[min(92vw,24rem)] rounded-2xl border border-espresso/10 bg-cream p-2 shadow-[0_24px_60px_-20px_rgba(42,27,20,0.45)]"
        >
          <ul className="grid grid-cols-2 gap-1">
            {LOCALES.map((l) => {
              const active = l.code === locale;
              return (
                <li key={l.code}>
                  <Link
                    href={`/${l.code}${rest ? `/${rest}` : ''}`}
                    hrefLang={l.bcp47}
                    lang={l.code}
                    role="menuitem"
                    aria-current={active ? 'true' : undefined}
                    onClick={() => setOpen(false)}
                    style={{ fontFamily: SCRIPT_FONT[l.script] }}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[0.82rem] leading-tight transition ${
                      active ? 'bg-espresso text-cream' : 'text-espresso hover:bg-espresso/8'
                    }`}
                  >
                    <Flag locale={l.code} />
                    <span>{l.nativeName}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
