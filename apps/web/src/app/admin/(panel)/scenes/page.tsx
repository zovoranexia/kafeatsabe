'use client';

import { useMemo, useState } from 'react';
import { LOCALES, scrollScenes, type Locale, type SceneContent } from '@kafe/shared';
import { Flag } from '@/components/Flag';
import { Badge, Button, Card, Empty, ErrorNote, Field, Input, PageHeader, Select, Spinner, Textarea, useAction, useApiData } from '@/components/admin/ui';
import { useAdmin } from '@/lib/admin/auth';

interface Scene {
  id: string;
  sceneOrder: number;
  startPercent: number;
  endPercent: number;
  alignment: 'SPLIT' | 'LEFT' | 'RIGHT' | 'CENTER';
  isActive: boolean;
  translations: Partial<Record<Locale, Partial<SceneContent>>>;
}

/** Which copy fields each layout actually renders. */
const FIELDS: Record<Scene['alignment'], string[]> = {
  SPLIT: ['eyebrow', 'titleLeft', 'titleRight', 'subtitle', 'scrollCue'],
  LEFT: ['eyebrow', 'title', 'body', 'metadata'],
  RIGHT: ['eyebrow', 'title', 'body', 'cards'],
  CENTER: ['eyebrow', 'title', 'subtitle', 'primaryCta', 'secondaryCta', 'infoBar'],
};
const LABEL: Record<string, string> = {
  eyebrow: 'Eyebrow', title: 'Title', titleLeft: 'Title — left word(s)', titleRight: 'Title — right word(s)', subtitle: 'Subtitle',
  body: 'Body', metadata: 'Metadata line', scrollCue: 'Scroll cue', infoBar: 'Info bar', cards: 'Cards', primaryCta: 'Primary button', secondaryCta: 'Secondary button',
};
const LONG = new Set(['subtitle', 'body']);

type Content = Partial<SceneContent>;

function SceneEditor({ scene, onSaved }: { scene: Scene; onSaved: () => void }) {
  const { api, can } = useAdmin();
  const run = useAction();
  const [meta, setMeta] = useState({ startPercent: scene.startPercent, endPercent: scene.endPercent, alignment: scene.alignment, isActive: scene.isActive });
  const [locale, setLocale] = useState<Locale>('en');
  const [drafts, setDrafts] = useState<Partial<Record<Locale, Content>>>({});
  const canEdit = can('scenes:update');

  const content: Content = drafts[locale] ?? scene.translations[locale] ?? {};
  const english: Content = scene.translations.en ?? {};
  const dirtyLocales = Object.keys(drafts) as Locale[];

  const update = (patch: Content) => setDrafts((d) => ({ ...d, [locale]: { ...content, ...patch } }));
  const fields = FIELDS[meta.alignment];

  const bundled = useMemo(() => scrollScenes[locale].find((s) => s.sceneOrder === scene.sceneOrder), [locale, scene.sceneOrder]);

  async function saveMeta() {
    if (await run(() => api(`/admin/scenes/${scene.id}`, { method: 'PATCH', body: { sceneOrder: scene.sceneOrder, ...meta } }), 'Scene saved')) onSaved();
  }
  async function saveCopy() {
    for (const l of dirtyLocales) {
      const body = { content: drafts[l] };
      const ok = await run(() => api(`/admin/scenes/${scene.id}/translations/${l}`, { method: 'PUT', body }));
      if (!ok) return;
    }
    setDrafts({});
    await run(async () => undefined, `Saved ${dirtyLocales.length} language${dirtyLocales.length > 1 ? 's' : ''}`);
    onSaved();
  }
  function restoreBundled() {
    if (!bundled) return;
    const { sceneOrder: _a, startPercent: _b, endPercent: _c, alignment: _d, ...rest } = bundled;
    setDrafts((d) => ({ ...d, [locale]: rest }));
  }

  const cardAt = (i: number) => content.cards?.[i] ?? { label: '', value: '', detail: '' };
  const setCard = (i: number, key: 'label' | 'value' | 'detail', v: string) => {
    const cards = [0, 1, 2].map((n) => (n === i ? { ...cardAt(n), [key]: v } : cardAt(n)));
    update({ cards });
  };
  const cta = (k: 'primaryCta' | 'secondaryCta') => content[k] ?? { label: '', href: '' };

  return (
    <Card
      title={`Scene ${scene.sceneOrder} — ${meta.alignment.toLowerCase()} · ${scene.startPercent}–${scene.endPercent}% of scroll`}
      actions={<Badge tone={scene.isActive ? 'green' : 'neutral'}>{scene.isActive ? 'Active' : 'Hidden'}</Badge>}
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Start %"><Input type="number" min={0} max={100} value={meta.startPercent} disabled={!canEdit} onChange={(e) => setMeta({ ...meta, startPercent: Number(e.target.value) })} /></Field>
        <Field label="End %"><Input type="number" min={0} max={100} value={meta.endPercent} disabled={!canEdit} onChange={(e) => setMeta({ ...meta, endPercent: Number(e.target.value) })} /></Field>
        <Field label="Layout">
          <Select value={meta.alignment} disabled={!canEdit} onChange={(e) => setMeta({ ...meta, alignment: e.target.value as Scene['alignment'] })}>
            <option value="SPLIT">Split (headline either side)</option>
            <option value="LEFT">Left column</option>
            <option value="RIGHT">Right column</option>
            <option value="CENTER">Centered CTA</option>
          </Select>
        </Field>
        <label className="flex items-end gap-2 pb-2 text-sm font-medium">
          <input type="checkbox" className="h-4 w-4 accent-[var(--color-terracotta)]" checked={meta.isActive} disabled={!canEdit} onChange={(e) => setMeta({ ...meta, isActive: e.target.checked })} />
          Active
        </label>
      </div>
      {canEdit && <div className="mt-3"><Button variant="ghost" onClick={saveMeta}>Save timing & layout</Button></div>}

      <hr className="my-5 border-espresso/10" />

      <div className="flex flex-wrap gap-1">
        {LOCALES.map((l) => (
          <button
            key={l.code}
            onClick={() => setLocale(l.code)}
            aria-pressed={locale === l.code}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-[0.68rem] font-bold ${locale === l.code ? 'bg-espresso text-cream' : 'text-espresso/70 hover:bg-espresso/10'}`}
          >
            <Flag locale={l.code} /> {l.short}
            {drafts[l.code] && <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4" lang={LOCALES.find((l) => l.code === locale)?.bcp47}>
        {fields.map((f) => {
          if (f === 'cards') {
            return (
              <div key={f} className="space-y-3">
                <p className="text-xs font-semibold text-espresso/75">Cards</p>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="grid gap-2 rounded-xl border border-espresso/12 p-3 sm:grid-cols-[1fr_2fr]">
                    <Input placeholder="Label" disabled={!canEdit} value={cardAt(i).label} onChange={(e) => setCard(i, 'label', e.target.value)} />
                    <Input placeholder="Value" disabled={!canEdit} value={cardAt(i).value} onChange={(e) => setCard(i, 'value', e.target.value)} />
                    <Input className="sm:col-span-2" placeholder="Detail" disabled={!canEdit} value={cardAt(i).detail} onChange={(e) => setCard(i, 'detail', e.target.value)} />
                  </div>
                ))}
              </div>
            );
          }
          if (f === 'primaryCta' || f === 'secondaryCta') {
            return (
              <div key={f} className="grid gap-2 sm:grid-cols-2">
                <Field label={`${LABEL[f]} — label`}><Input disabled={!canEdit} value={cta(f).label} onChange={(e) => update({ [f]: { ...cta(f), label: e.target.value } })} /></Field>
                <Field label={`${LABEL[f]} — link`} hint="Site path, e.g. /menu (the language prefix is added automatically)">
                  <Input disabled={!canEdit} value={cta(f).href} onChange={(e) => update({ [f]: { ...cta(f), href: e.target.value } })} />
                </Field>
              </div>
            );
          }
          const val = (content as Record<string, string | undefined>)[f] ?? '';
          const enVal = (english as Record<string, string | undefined>)[f];
          return (
            <Field key={f} label={LABEL[f]} hint={locale !== 'en' && enVal ? `English: ${enVal}` : undefined}>
              {LONG.has(f) ? (
                <Textarea rows={3} disabled={!canEdit} value={val} onChange={(e) => update({ [f]: e.target.value })} />
              ) : (
                <Input disabled={!canEdit} value={val} onChange={(e) => update({ [f]: e.target.value })} />
              )}
            </Field>
          );
        })}
      </div>

      {canEdit && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button onClick={saveCopy} disabled={!dirtyLocales.length}>
            Save copy{dirtyLocales.length > 1 ? ` (${dirtyLocales.length} languages)` : ''}
          </Button>
          <Button variant="ghost" onClick={restoreBundled} title="Load the original seeded text for this language into the form (not saved until you press Save)">
            Reset to original text
          </Button>
        </div>
      )}
    </Card>
  );
}

export default function ScenesAdminPage() {
  const { data, loading, error, reload } = useApiData<Scene[]>('/admin/scenes');
  return (
    <>
      <PageHeader
        title="Scroll scenes"
        subtitle="The four text scenes that play over the coffee animation. Timing is the share of the pinned scroll distance each scene occupies; copy is edited per language and falls back to English."
      />
      {loading && !data && <Spinner />}
      {error && <ErrorNote message={error} />}
      {data && data.length === 0 && <Empty>No scenes yet — run the database seed.</Empty>}
      <div className="space-y-6">{data?.map((s) => <SceneEditor key={`${s.id}-${JSON.stringify(s.translations).length}`} scene={s} onSaved={reload} />)}</div>
    </>
  );
}
