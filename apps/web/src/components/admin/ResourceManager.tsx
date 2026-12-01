'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { diliLocalToUtcIso, formatDiliDateTime, pickLocalized, utcToDiliLocal, type LocalizedText, type Resource } from '@kafe/shared';
import { useAdmin } from '@/lib/admin/auth';
import {
  Badge,
  Button,
  Empty,
  ErrorNote,
  Field,
  Input,
  LocalizedInput,
  Modal,
  PageHeader,
  Select,
  Spinner,
  Table,
  Td,
  Textarea,
  useAction,
  useApiData,
  useConfirm,
} from './ui';

type Row = Record<string, any> & { id: string };

export type FieldDef =
  | { key: string; label: string; type: 'text' | 'textarea' | 'slug' | 'url' | 'email'; required?: boolean; hint?: string }
  | { key: string; label: string; type: 'number' | 'decimal' | 'float'; required?: boolean; hint?: string; step?: string }
  | { key: string; label: string; type: 'bool'; hint?: string }
  | { key: string; label: string; type: 'localized' | 'localizedLong'; required?: boolean; hint?: string }
  | { key: string; label: string; type: 'datetime'; required?: boolean; hint?: string }
  | { key: string; label: string; type: 'select'; required?: boolean; hint?: string; lookup: { endpoint: string; label: (row: Row) => string } };

export interface ResourceConfig {
  title: string;
  subtitle?: string;
  singular: string;
  endpoint: string;
  /** RBAC resource: gates the New / Edit / Delete buttons */
  resource: Resource;
  fields: FieldDef[];
  defaults: Record<string, unknown>;
  columns: { header: string; cell: (row: Row, lookups: Record<string, Row[]>) => ReactNode }[];
}

const isEmpty = (v: unknown) => v === undefined || v === null || v === '' || (typeof v === 'object' && !Object.keys(v as object).length);

function toPayload(fields: FieldDef[], form: Record<string, any>) {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = form[f.key];
    if (f.type === 'datetime') out[f.key] = v ? diliLocalToUtcIso(String(v)) : null;
    else if (f.type === 'number' || f.type === 'decimal' || f.type === 'float') out[f.key] = v === '' || v === undefined ? null : Number(v);
    else if (f.type === 'bool') out[f.key] = !!v;
    else if (f.type === 'localized' || f.type === 'localizedLong') out[f.key] = v ?? {};
    else out[f.key] = isEmpty(v) ? null : v;
  }
  return out;
}

function toForm(fields: FieldDef[], row: Row | null, defaults: Record<string, unknown>) {
  if (!row) return { ...defaults };
  const form: Record<string, any> = {};
  for (const f of fields) {
    const v = row[f.key];
    form[f.key] = f.type === 'datetime' ? (v ? utcToDiliLocal(v) : '') : (v ?? (f.type === 'bool' ? false : ''));
  }
  return form;
}

export function ResourceManager({ cfg }: { cfg: ResourceConfig }) {
  const { api, can } = useAdmin();
  const run = useAction();
  const { confirm, dialog } = useConfirm();
  const { data, loading, error, reload } = useApiData<Row[]>(cfg.endpoint);
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // option lists for `select` fields
  const lookupFields = cfg.fields.filter((f): f is Extract<FieldDef, { type: 'select' }> => f.type === 'select');
  const lookupPath = lookupFields[0]?.lookup.endpoint ?? null;
  const { data: lookupData } = useApiData<Row[]>(lookupPath);
  const lookups = useMemo(() => (lookupFields[0] && lookupData ? { [lookupFields[0].key]: lookupData } : {}), [lookupFields, lookupData]);

  const canCreate = can(`${cfg.resource}:create` as never);
  const canUpdate = can(`${cfg.resource}:update` as never);
  const canDelete = can(`${cfg.resource}:delete` as never);

  const open = (row: Row | 'new') => {
    setEditing(row);
    setFormError(null);
    setForm(toForm(cfg.fields, row === 'new' ? null : row, cfg.defaults));
  };

  async function save() {
    setBusy(true);
    setFormError(null);
    try {
      const payload = toPayload(cfg.fields, form);
      if (editing === 'new') await api(cfg.endpoint, { method: 'POST', body: payload });
      else await api(`${cfg.endpoint}/${(editing as Row).id}`, { method: 'PATCH', body: payload });
      setEditing(null);
      reload();
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!(await confirm(`Delete this ${cfg.singular}? This cannot be undone.`))) return;
    if (await run(() => api(`${cfg.endpoint}/${row.id}`, { method: 'DELETE' }), `${cfg.singular} deleted`)) reload();
  }

  const set = (key: string, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <>
      <PageHeader
        title={cfg.title}
        subtitle={cfg.subtitle}
        actions={canCreate && <Button onClick={() => open('new')}>+ New {cfg.singular}</Button>}
      />
      {loading && !data && <Spinner />}
      {error && <ErrorNote message={error} />}
      {data && data.length === 0 && <Empty>No {cfg.title.toLowerCase()} yet.</Empty>}
      {data && data.length > 0 && (
        <Table head={[...cfg.columns.map((c) => c.header), '']}>
          {data.map((row) => (
            <tr key={row.id} className="hover:bg-espresso/[0.025]">
              {cfg.columns.map((c) => (
                <Td key={c.header}>{c.cell(row, lookups)}</Td>
              ))}
              <Td className="whitespace-nowrap text-right">
                {canUpdate && (
                  <Button variant="ghost" className="mr-2 !px-2.5 !py-1" onClick={() => open(row)}>
                    Edit
                  </Button>
                )}
                {canDelete && (
                  <Button variant="ghost" className="!px-2.5 !py-1 !text-red-700" onClick={() => remove(row)}>
                    Delete
                  </Button>
                )}
              </Td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={!!editing} wide title={editing === 'new' ? `New ${cfg.singular}` : `Edit ${cfg.singular}`} onClose={() => setEditing(null)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="space-y-5"
        >
          {cfg.fields.map((f) => {
            switch (f.type) {
              case 'localized':
              case 'localizedLong':
                return (
                  <LocalizedInput
                    key={f.key}
                    label={f.label}
                    required={f.required}
                    multiline={f.type === 'localizedLong'}
                    value={form[f.key] as LocalizedText}
                    onChange={(v) => set(f.key, v)}
                  />
                );
              case 'bool':
                return (
                  <label key={f.key} className="flex items-center gap-2.5 text-sm font-medium">
                    <input type="checkbox" className="h-4 w-4 accent-[var(--color-terracotta)]" checked={!!form[f.key]} onChange={(e) => set(f.key, e.target.checked)} />
                    {f.label}
                    {f.hint && <span className="text-xs font-normal text-espresso/50">— {f.hint}</span>}
                  </label>
                );
              case 'textarea':
                return (
                  <Field key={f.key} label={f.label} hint={f.hint} required={f.required}>
                    <Textarea value={form[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
                  </Field>
                );
              case 'select':
                return (
                  <Field key={f.key} label={f.label} hint={f.hint} required={f.required}>
                    <Select value={form[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} required={f.required}>
                      <option value="">— select —</option>
                      {(lookups[f.key] ?? []).map((r) => (
                        <option key={r.id} value={r.id}>
                          {f.lookup.label(r)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                );
              case 'datetime':
                return (
                  <Field key={f.key} label={`${f.label} (Dili time, UTC+09:00)`} hint={f.hint} required={f.required}>
                    <Input type="datetime-local" value={form[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} required={f.required} />
                  </Field>
                );
              case 'number':
              case 'decimal':
              case 'float':
                return (
                  <Field key={f.key} label={f.label} hint={f.hint} required={f.required}>
                    <Input type="number" step={f.step ?? (f.type === 'number' ? '1' : f.type === 'decimal' ? '0.01' : 'any')} value={form[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} required={f.required} />
                  </Field>
                );
              default:
                return (
                  <Field key={f.key} label={f.label} hint={f.hint} required={f.required}>
                    <Input
                      type={f.type === 'email' ? 'email' : 'text'}
                      value={form[f.key] ?? ''}
                      onChange={(e) => set(f.key, f.type === 'slug' ? e.target.value.toLowerCase().replace(/\s+/g, '-') : e.target.value)}
                      required={f.required}
                    />
                  </Field>
                );
            }
          })}
          {formError && <ErrorNote message={formError} />}
          <div className="flex justify-end gap-2 border-t border-espresso/10 pt-4">
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>
      {dialog}
    </>
  );
}

// ───────────── shared cell helpers ─────────────
export const L = (v: unknown) => pickLocalized(v as LocalizedText, 'en');
export const yesNo = (v: boolean, yes = 'Yes', no = 'No') => <Badge tone={v ? 'green' : 'neutral'}>{v ? yes : no}</Badge>;
export const diliDate = (v?: string | null) => (v ? formatDiliDateTime(v, 'en') : '—');
