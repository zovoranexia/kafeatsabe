'use client';

import { useEffect, useRef, useState } from 'react';
import { BRAND_COLORS, type FramesManifest } from '@kafe/shared';
import { Badge, Button, Card, Empty, ErrorNote, Field, Input, PageHeader, Spinner, useAction, useApiData, useConfirm } from '@/components/admin/ui';
import { diliDate } from '@/components/admin/ResourceManager';
import { useAdmin } from '@/lib/admin/auth';

interface Asset {
  id: string;
  kind: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  title: string;
  url: string;
  mimeType: string | null;
  sizeBytes: number | null;
  createdAt: string;
}
interface FramesSetting {
  enabled?: boolean;
  backgroundColor?: string | null;
  scrollHeightVh?: number;
}

const kb = (n: number | null) => (n ? (n > 1_048_576 ? `${(n / 1_048_576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`) : '');

function FramesPanel() {
  const { api, can } = useAdmin();
  const run = useAction();
  const { data: settings, reload } = useApiData<Record<string, FramesSetting>>('/admin/settings');
  const [manifest, setManifest] = useState<FramesManifest | null>(null);
  const [form, setForm] = useState<FramesSetting>({ enabled: true, backgroundColor: '', scrollHeightVh: 550 });
  const canEdit = can('settings:update');

  useEffect(() => {
    fetch('/frames/frames-manifest.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then(setManifest).catch(() => setManifest(null));
  }, []);
  useEffect(() => {
    const f = settings?.frames;
    if (f) setForm({ enabled: f.enabled !== false, backgroundColor: f.backgroundColor ?? '', scrollHeightVh: f.scrollHeightVh ?? 550 });
  }, [settings]);

  const save = () =>
    run(
      () => api('/admin/settings/frames', { method: 'PUT', body: { enabled: !!form.enabled, backgroundColor: form.backgroundColor || null, scrollHeightVh: Number(form.scrollHeightVh) } }),
      'Scroll stage saved (public pages refresh within a minute)',
    ).then((ok) => ok && reload());

  return (
    <Card title="Scroll animation (frame sequence)">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 text-sm">
          {manifest ? (
            <dl className="grid grid-cols-[8rem_1fr] gap-y-1.5">
              <dt className="text-espresso/55">Frames</dt><dd className="font-semibold">{manifest.totalFrames}</dd>
              <dt className="text-espresso/55">Desktop</dt><dd>{manifest.desktop.width}×{manifest.desktop.height} WebP</dd>
              <dt className="text-espresso/55">Mobile</dt><dd>{manifest.mobile.width}×{manifest.mobile.height} WebP</dd>
              <dt className="text-espresso/55">Detected edge colour</dt>
              <dd className="flex items-center gap-2"><span className="h-4 w-4 rounded border border-espresso/20" style={{ background: manifest.backgroundColor }} />{manifest.backgroundColor}</dd>
            </dl>
          ) : (
            <ErrorNote message="frames-manifest.json not found. Run `npm run frames` in the repository, then rebuild the web app." />
          )}
          <p className="text-xs leading-relaxed text-espresso/55">
            The frames are generated from <code>assets/coffee-master.mp4</code> by <code>scripts/extract-frames.mjs</code> (FFmpeg → WebP). To replace the animation, swap the video and run <code>npm run frames</code>.
          </p>
        </div>
        <div className="space-y-4">
          <label className="flex items-center gap-2.5 text-sm font-medium">
            <input type="checkbox" className="h-4 w-4 accent-[var(--color-terracotta)]" checked={!!form.enabled} disabled={!canEdit} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} />
            Enable the scroll-driven animation (off = still poster + stacked sections)
          </label>
          <Field label="Pinned scroll length (vh)" hint="Default 550. Longer = slower playback.">
            <Input type="number" min={200} max={1200} step={10} disabled={!canEdit} value={form.scrollHeightVh ?? 550} onChange={(e) => setForm({ ...form, scrollHeightVh: Number(e.target.value) })} />
          </Field>
          <Field label="Background colour override" hint={`Leave empty to use the colour detected from the video (${manifest?.backgroundColor ?? BRAND_COLORS.cream}).`}>
            <div className="flex gap-2">
              <Input placeholder="#F4EDE3" maxLength={7} disabled={!canEdit} value={form.backgroundColor ?? ''} onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })} />
              <input type="color" aria-label="Pick colour" className="h-10 w-12 cursor-pointer rounded border border-espresso/20" disabled={!canEdit} value={/^#[0-9a-f]{6}$/i.test(form.backgroundColor ?? '') ? form.backgroundColor! : manifest?.backgroundColor ?? '#f4ede3'} onChange={(e) => setForm({ ...form, backgroundColor: e.target.value.toUpperCase() })} />
            </div>
          </Field>
          {canEdit && <Button onClick={save}>Save scroll stage</Button>}
        </div>
      </div>
    </Card>
  );
}

export default function MediaPage() {
  const { api, can } = useAdmin();
  const run = useAction();
  const { confirm, dialog } = useConfirm();
  const { data, loading, error, reload } = useApiData<Asset[]>('/admin/media');
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      const body = new FormData();
      body.append('file', file);
      body.append('title', file.name.replace(/\.[^.]+$/, ''));
      await run(() => api('/admin/media', { method: 'POST', body }), `Uploaded ${file.name}`);
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = '';
    reload();
  }

  return (
    <>
      <PageHeader title="Media & frames" subtitle="Upload images, videos and PDFs (jpg, png, webp, avif, mp4, webm, pdf — max 25 MB), and manage the scroll animation." />
      <div className="space-y-6">
        <FramesPanel />
        <Card
          title="Media library"
          actions={
            can('media:create') && (
              <>
                <input ref={fileRef} type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,application/pdf" onChange={(e) => upload(e.target.files)} />
                <Button disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? 'Uploading…' : '+ Upload'}</Button>
              </>
            )
          }
        >
          {loading && !data && <Spinner />}
          {error && <ErrorNote message={error} />}
          {data && data.length === 0 && <Empty>No files uploaded yet.</Empty>}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data?.map((a) => (
              <li key={a.id} className="overflow-hidden rounded-xl border border-espresso/12 bg-white">
                <div className="grid aspect-[4/3] place-items-center bg-espresso/5">
                  {a.kind === 'IMAGE' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.url} alt={a.title} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <Badge tone="blue">{a.kind}</Badge>
                  )}
                </div>
                <div className="space-y-1.5 p-3 text-xs">
                  <p className="truncate font-semibold" title={a.title}>{a.title}</p>
                  <p className="text-espresso/50">{kb(a.sizeBytes)} · {diliDate(a.createdAt)}</p>
                  <div className="flex gap-1.5 pt-1">
                    <Button variant="ghost" className="!px-2 !py-1 !text-[0.7rem]" onClick={() => navigator.clipboard.writeText(a.url).then(() => run(async () => undefined, 'URL copied'))}>Copy URL</Button>
                    {can('media:delete') && (
                      <Button variant="ghost" className="!px-2 !py-1 !text-[0.7rem] !text-red-700" onClick={async () => (await confirm(`Delete “${a.title}”? Pages using it will show a broken image.`)) && (await run(() => api(`/admin/media/${a.id}`, { method: 'DELETE' }), 'Deleted')) && reload()}>Delete</Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      {dialog}
    </>
  );
}
