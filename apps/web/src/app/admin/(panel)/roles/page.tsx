'use client';

import { useMemo, useState } from 'react';
import { ACTIONS, RESOURCES } from '@kafe/shared';
import { Badge, Button, Card, ErrorNote, Field, Input, Modal, PageHeader, Spinner, Textarea, useAction, useApiData, useConfirm } from '@/components/admin/ui';
import { useAdmin } from '@/lib/admin/auth';

interface Role {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
  _count: { users: number };
}
interface Permission {
  key: string;
}

export default function RolesPage() {
  const { api, can, user } = useAdmin();
  const run = useAction();
  const { confirm, dialog } = useConfirm();
  const { data, loading, error, reload } = useApiData<Role[]>('/admin/roles');
  const { data: catalog } = useApiData<Permission[]>('/admin/roles/permissions');
  const [editing, setEditing] = useState<Role | 'new' | null>(null);
  const [form, setForm] = useState({ name: '', description: '', permissions: new Set<string>() });
  const [formError, setFormError] = useState<string | null>(null);
  const available = useMemo(() => new Set(catalog?.map((p) => p.key)), [catalog]);

  const locked = editing !== 'new' && editing !== null && (editing.name === 'SUPER_ADMIN' || editing.id === user?.id);
  const lockedReason = editing && editing !== 'new' && editing.name === 'SUPER_ADMIN' ? 'SUPER_ADMIN always has every permission and cannot be edited.' : 'You cannot edit your own role.';

  const open = (r: Role | 'new') => {
    setEditing(r);
    setFormError(null);
    setForm(r === 'new' ? { name: '', description: '', permissions: new Set() } : { name: r.name, description: r.description ?? '', permissions: new Set(r.permissions) });
  };
  const toggle = (key: string) =>
    setForm((f) => {
      const next = new Set(f.permissions);
      next.has(key) ? next.delete(key) : next.add(key);
      return { ...f, permissions: next };
    });

  async function save() {
    setFormError(null);
    try {
      const permissions = [...form.permissions];
      if (editing === 'new') await api('/admin/roles', { method: 'POST', body: { name: form.name, description: form.description, permissions } });
      else await api(`/admin/roles/${(editing as Role).id}`, { method: 'PATCH', body: { description: form.description, permissions } });
      setEditing(null);
      reload();
    } catch (e) {
      setFormError((e as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        title="Roles & permissions"
        subtitle="Permissions follow a resource:action pattern and are enforced by the API on every request. You can only grant permissions you hold yourself."
        actions={can('roles:create') && <Button onClick={() => open('new')}>+ New role</Button>}
      />
      {loading && !data && <Spinner />}
      {error && <ErrorNote message={error} />}
      <div className="grid gap-4 md:grid-cols-2">
        {data?.map((r) => (
          <Card key={r.id} title={r.name} actions={<div className="flex gap-1.5">{r.isSystem && <Badge>System</Badge>}<Badge tone="blue">{r._count.users} user{r._count.users === 1 ? '' : 's'}</Badge></div>}>
            <p className="text-sm text-espresso/65">{r.description}</p>
            <p className="mt-3 text-xs font-semibold text-espresso/50">{r.name === 'SUPER_ADMIN' ? 'All permissions' : `${r.permissions.length} permissions`}</p>
            <div className="mt-3 flex gap-2">
              {can('roles:update') && <Button variant="ghost" className="!px-3 !py-1" onClick={() => open(r)}>{r.name === 'SUPER_ADMIN' ? 'View' : 'Edit'}</Button>}
              {can('roles:delete') && !r.isSystem && (
                <Button variant="ghost" className="!px-3 !py-1 !text-red-700" onClick={async () => (await confirm(`Delete the role ${r.name}?`)) && (await run(() => api(`/admin/roles/${r.id}`, { method: 'DELETE' }), 'Role deleted')) && reload()}>Delete</Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal open={!!editing} wide title={editing === 'new' ? 'New role' : `Role: ${form.name}`} onClose={() => setEditing(null)}>
        <form onSubmit={(e) => (e.preventDefault(), save())} className="space-y-5">
          {editing === 'new' && (
            <Field label="Name" hint="UPPER_SNAKE_CASE, e.g. CONTENT_MANAGER" required>
              <Input required pattern="[A-Z][A-Z0-9_]{1,39}" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase().replace(/\s+/g, '_') })} />
            </Field>
          )}
          <Field label="Description"><Textarea rows={2} disabled={locked} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          {locked && <p className="rounded-lg bg-amber-500/15 p-3 text-sm text-amber-900">{lockedReason}</p>}

          <div className="overflow-x-auto rounded-xl border border-espresso/12 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-espresso/[0.03] text-[0.68rem] uppercase tracking-wider text-espresso/55">
                <tr>
                  <th className="px-4 py-2.5 text-left font-bold">Resource</th>
                  {ACTIONS.map((a) => <th key={a} className="px-3 py-2.5 text-center font-bold">{a}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso/8">
                {RESOURCES.map((res) => (
                  <tr key={res}>
                    <td className="px-4 py-2 font-semibold capitalize">{res}</td>
                    {ACTIONS.map((a) => {
                      const key = `${res}:${a}`;
                      const exists = available.has(key);
                      const checked = editing !== 'new' && editing?.name === 'SUPER_ADMIN' ? exists : form.permissions.has(key);
                      return (
                        <td key={a} className="px-3 py-2 text-center">
                          {exists ? (
                            <input
                              type="checkbox"
                              aria-label={key}
                              className="h-4 w-4 accent-[var(--color-terracotta)]"
                              checked={checked}
                              disabled={locked || !can(key as never)}
                              onChange={() => toggle(key)}
                            />
                          ) : (
                            <span className="text-espresso/20">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {formError && <ErrorNote message={formError} />}
          <div className="flex justify-end gap-2 border-t border-espresso/10 pt-4">
            <Button variant="ghost" onClick={() => setEditing(null)}>Close</Button>
            {!locked && <Button type="submit">Save role</Button>}
          </div>
        </form>
      </Modal>
      {dialog}
    </>
  );
}
