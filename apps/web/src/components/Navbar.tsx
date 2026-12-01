'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';
import { OpenStatus } from './OpenStatus';
import { useI18n, useT } from '@/lib/i18n';
import { NAV_LINKS } from '@/lib/nav';

export function Navbar() {
  const { locale } = useI18n();
  const t = useT();
  const pathname = usePathname() ?? '';
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.classList.toggle('overflow-hidden', open);
    return () => document.documentElement.classList.remove('overflow-hidden');
  }, [open]);

  const isActive = (path: string) => (path === '' ? pathname === `/${locale}` : pathname.startsWith(`/${locale}${path}`));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        solid || open ? 'bg-cream/85 shadow-[0_1px_0_rgba(42,27,20,0.08)] backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href={`/${locale}`} className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-2xl font-semibold tracking-tight text-espresso" aria-label="Kafe Atsabe">
          <Logo size={40} />
          <span className="max-[380px]:hidden">
            Kafe <span className="text-terracotta">Atsabe</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.key}
              href={`/${locale}${l.path}`}
              aria-current={isActive(l.path) ? 'page' : undefined}
              className={`whitespace-nowrap rounded-full px-3 py-2 text-[0.8rem] font-medium transition ${
                isActive(l.path) ? 'bg-espresso text-cream' : 'text-espresso/80 hover:bg-espresso/8 hover:text-espresso'
              }`}
            >
              {t(l.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden xl:block">
            <OpenStatus compact />
          </div>
          <LanguageSwitcher />
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-espresso/20 lg:hidden"
            aria-label={t('nav.toggle')}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-px w-5 bg-espresso transition ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 top-1.5 h-px w-5 bg-espresso transition ${open ? 'opacity-0' : ''}`} />
              <span className={`absolute left-0 h-px w-5 bg-espresso transition ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-cream px-6 py-8 lg:hidden">
          <ul className="space-y-1">
            {NAV_LINKS.map((l) => (
              <li key={l.key}>
                <Link
                  href={`/${locale}${l.path}`}
                  className={`block rounded-xl px-4 py-3.5 font-display text-3xl ${isActive(l.path) ? 'text-terracotta' : 'text-espresso'}`}
                >
                  {t(l.key)}
                </Link>
              </li>
            ))}
          </ul>
          <OpenStatus className="mt-8" />
        </nav>
      )}
    </header>
  );
}
