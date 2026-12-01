'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';

/** Floating "Back to top" button — appears once the visitor has scrolled past the first screen. */
export function BackToTop() {
  const t = useT();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = (window as any).__lenis;
    if (lenis && !reduced) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={goTop}
      aria-label={t('common.backToTop')}
      title={t('common.backToTop')}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full border border-espresso/20 bg-cream/85 text-espresso shadow-[0_10px_30px_-12px_rgba(42,27,20,0.55)] backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-espresso hover:text-cream focus-visible:opacity-100 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
        <path d="M9 14.5V3.5M3.5 8.5L9 3l5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
