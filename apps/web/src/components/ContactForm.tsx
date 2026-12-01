'use client';

import { useState, type FormEvent } from 'react';
import { useI18n, useT } from '@/lib/i18n';

type Type = 'CONTACT' | 'WHOLESALE' | 'EXPORT';

export function ContactForm({ defaultType = 'CONTACT' }: { defaultType?: Type }) {
  const t = useT();
  const { locale } = useI18n();
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    setState('sending');
    try {
      const res = await fetch('/api/v1/public/inquiries', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, locale }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setState('done');
    } catch {
      setState('error');
    }
  }

  const field = 'w-full rounded-xl border border-espresso/20 bg-white/60 px-4 py-3 text-sm text-espresso outline-none transition placeholder:text-espresso/40 focus:border-terracotta focus:bg-white';
  const label = 'mb-1.5 block text-xs font-semibold tracking-wide text-espresso/75';

  if (state === 'done') {
    return (
      <div role="status" className="rounded-2xl border border-emerald-700/25 bg-emerald-700/10 p-8 text-emerald-950">
        <p className="font-display text-2xl">{t('form.success')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
      {/* honeypot: hidden from people, irresistible to bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <div>
        <label htmlFor="type" className={label}>{t('form.type')}</label>
        <select id="type" name="type" defaultValue={defaultType} className={field}>
          <option value="CONTACT">{t('form.type.contact')}</option>
          <option value="WHOLESALE">{t('form.type.wholesale')}</option>
          <option value="EXPORT">{t('form.type.export')}</option>
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>{t('form.name')} *</label>
          <input id="name" name="name" required minLength={2} maxLength={120} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="email" className={label}>{t('form.email')} *</label>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor="phone" className={label}>{t('form.phone')}</label>
          <input id="phone" name="phone" type="tel" maxLength={40} autoComplete="tel" className={field} />
        </div>
        <div>
          <label htmlFor="company" className={label}>{t('form.company')}</label>
          <input id="company" name="company" maxLength={120} autoComplete="organization" className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="country" className={label}>{t('form.country')}</label>
          <input id="country" name="country" maxLength={80} autoComplete="country-name" className={field} />
        </div>
      </div>

      <div>
        <label htmlFor="message" className={label}>{t('form.message')} *</label>
        <textarea id="message" name="message" required minLength={5} maxLength={4000} rows={6} className={`${field} resize-y`} />
      </div>

      {state === 'error' && (
        <p role="alert" className="text-sm font-medium text-terracotta">{t('form.error')}</p>
      )}

      <button type="submit" disabled={state === 'sending'} className="btn btn-primary w-full disabled:opacity-60 sm:w-auto">
        {state === 'sending' ? t('form.sending') : t('form.submit')}
      </button>
    </form>
  );
}
