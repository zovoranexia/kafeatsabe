'use client';

import { useMemo, useState } from 'react';
import { LOCALES, type Locale } from '@kafe/shared';
import { Flag } from '@/components/Flag';
import { Button, Card, ErrorNote, Input, PageHeader, Spinner, Textarea, useAction, useApiData } from '@/components/admin/ui';
import { useAdmin } from '@/lib/admin/auth';

interface Entry {
  key: string;
  value: string;
  english: string;
}
interface Coverage {
  locale: Locale;
  translated: number;
  total: number;
}

export default function TranslationsPage() {
  const { api, can } = useAdmin();
  const run = useAction();
  const [locale, setLocale] = useState<Locale>('tet');
  const [q, setQ] = useState('');
  const [edits, setEdits] = useState<Record<string, string>>({});
  const { data, loading, error, reload } = useApiData<Entry[]>(`/admin/translations?locale=${locale}`);
  const { data: coverage, reload: reloadCoverage } = useApiData<Coverage[]>('/admin/translations/coverage');
  const canEdit = can('translations:update');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data ?? []).filter((r) => !needle || r.key.toLowerCase().includes(needle) || r.english.toLowerCase().includes(needle) || r.value.toLowerCase().includes(needle));
  }, [data, q]);

  const dirty = Object.keys(edits);
  const groups = useMemo(() => {
    const g = new Map<string, Entry[]>();
    for (const r of rows) {
      const k = r.key.split('.')[0];
      g.set(k, [...(g.get(k) ?? []), r]);
    }
    return [...g.entries()];
  }, [rows]);

  async function save() {
    const entries = dirty.map((key) => ({ key, value: edits[key] }));
    if (await run(() => api('/admin/translations', { method: 'PUT', body: { locale, entries } }), `Saved ${entries.length} string${entries.length > 1 ? 's' : ''}`)) {
      setEdits({});
      reload();
      reloadCoverage();
    }
  }

  const switchLocale = (l: Locale) => {
    if (dirty.length && !confirm('Discard unsaved changes?')) return;
    setEdits({});
    setLocale(l);
  };

  return (
    <>
      <PageHeader
        title="Translations"
        subtitle="Navigation, footer, mission pillars, story, status badges and form labels for all 13 languages. Blank strings fall back to English on the public site."
        actions={canEdit && <Button onClick={save} disabled={!dirty.length}>Save {dirty.length ? `${dirty.length} change${dirty.length > 1 ? 's' : ''}` : ''}</Button>}
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {LOCALES.map((l) => {
          const c = coverage?.find((x) => x.locale === l.code);
          const pct = c ? Math.round((c.translated / c.total) * 100) : 0;
          return (
            <button
              key={l.code}
              onClick={() => switchLocale(l.code)}
              aria-pressed={locale === l.code}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${locale === l.code ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 bg-white/60 hover:border-espresso/40'}`}
            >
              <Flag locale={l.code} />
              <span>
                {l.name}
                <span className={`block text-[0.62rem] font-medium ${locale === l.code ? 'text-cream/60' : pct === 100 ? 'text-emerald-700' : 'text-terracotta'}`}>{pct}% translated</span>
              </span>
            </button>
          );
        })}
      </div>

      <Input placeholder="Search keys or text…" value={q} onChange={(e) => setQ(e.target.value)} className="mb-5 max-w-md" />
      {loading && !data && <Spinner />}
      {error && <ErrorNote message={error} />}

      <div className="space-y-6">
        {groups.map(([group, entries]) => (
          <Card key={group} title={group}>
            <div className="divide-y divide-espresso/8">
              {entries.map((r) => {
                const value = edits[r.key] ?? r.value;
                const long = r.english.length > 90;
                return (
                  <div key={r.key} className="grid gap-2 py-3 md:grid-cols-[1fr_1.4fr] md:gap-6">
                    <div>
                      <code className="text-[0.68rem] font-bold text-terracotta">{r.key}</code>
                      <p className="mt-1 text-sm text-espresso/70">{r.english}</p>
                    </div>
                    {long ? (
                      <Textarea lang={LOCALES.find((l) => l.code === locale)?.bcp47} value={value} disabled={!canEdit} onChange={(e) => setEdits({ ...edits, [r.key]: e.target.value })} className={edits[r.key] !== undefined ? '!border-terracotta' : ''} />
                    ) : (
                      <Input lang={LOCALES.find((l) => l.code === locale)?.bcp47} value={value} disabled={!canEdit} onChange={(e) => setEdits({ ...edits, [r.key]: e.target.value })} className={edits[r.key] !== undefined ? '!border-terracotta' : ''} />
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
