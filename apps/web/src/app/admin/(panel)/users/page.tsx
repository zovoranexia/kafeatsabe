'use client';

import { useState } from 'react';
import { LOCALES } from '@kafe/shared';
import { Badge, Button, ErrorNote, Field, Input, Modal, PageHeader, Select, Spinner, Table, Td, useAction, useApiData, useConfirm } from '@/components/admin/ui';
import { diliDate } from '@/components/admin/ResourceManager';
import { useAdmin } from '@/lib/admin/auth';

interface User {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  preferredLocale: string;
  lastLoginAt: string | null;
  roleId: string;
  role: { id: string; name: string };
}
interface Role {
  id: string;
  name: string;
}

const blank = { email: '', name: '', password: '', roleId: '', isActive: true, preferredLocale: 'en' };

export default function UsersPage() {
  const { api, can, user: me } = useAdmin();
  const run = useAction();
  const { confirm, dialog } = useConfirm();
  const { data, loading, error, reload } = useApiData<User[]>('/admin/users');
  const { data: roles } = useApiData<Role[]>(can('roles:read') ? '/admin/roles' : null);
  const [editing, setEditing] = useState<User | 'new' | null>(null);
  const [form, setForm] = useState({ ...blank });
  const [formError, setFormError] = useState<string | null>(null);

  const open = (u: User | 'new') => {
    setEditing(u);
    setFormError(null);
    setForm(u === 'new' ? { ...blank, roleId: roles?.find((r) => r.name === 'EDITOR')?.id ?? '' } : { email: u.email, name: u.name, password: '', roleId: u.roleId, isActive: u.isActive, preferredLocale: u.preferredLocale });
  };

  async function save() {
    setFormError(null);
    try {
      if (editing === 'new') await api('/admin/users', { method: 'POST', body: form });
      else {
        const { email: _e, password, ...rest } = form;
        await api(`/admin/users/${(editing as User).id}`, { method: 'PATCH', body: { ...rest, ...(password ? { password } : {}) } });
      }
      setEditing(null);
      reload();
    } catch (e) {
      setFormError((e as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Staff accounts. Each user has exactly one role; what they can do is defined in Roles & permissions."
        actions={can('users:create') && <Button onClick={() => open('new')}>+ New user</Button>}
      />
      {loading && !data && <Spinner />}
      {error && <ErrorNote message={error} />}
      {data && (
        <Table head={['User', 'Role', 'Status', 'Last sign-in (Dili)', '']}>
          {data.map((u) => (
            <tr key={u.id}>
              <Td><strong>{u.name}</strong>{u.id === me?.id && <span className="ml-2 text-xs text-espresso/45">(you)</span>}<span className="block text-xs text-espresso/55">{u.email}</span></Td>
              <Td><Badge tone={u.role.name === 'SUPER_ADMIN' ? 'red' : 'blue'}>{u.role.name}</Badge></Td>
              <Td><Badge tone={u.isActive ? 'green' : 'neutral'}>{u.isActive ? 'Active' : 'Disabled'}</Badge></Td>
              <Td className="text-xs">{diliDate(u.lastLoginAt)}</Td>
              <Td className="whitespace-nowrap text-right">
                {can('users:update') && <Button variant="ghost" className="mr-2 !px-2.5 !py-1" onClick={() => open(u)}>Edit</Button>}
                {can('users:delete') && u.id !== me?.id && (
                  <Button variant="ghost" className="!px-2.5 !py-1 !text-red-700" onClick={async () => (await confirm(`Delete ${u.name}? They will lose access immediately.`)) && (await run(() => api(`/admin/users/${u.id}`, { method: 'DELETE' }), 'User deleted')) && reload()}>Delete</Button>
                )}
              </Td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={!!editing} title={editing === 'new' ? 'New user' : 'Edit user'} onClose={() => setEditing(null)}>
        <form onSubmit={(e) => (e.preventDefault(), save())} className="space-y-4">
          <Field label="Full name" required><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Email" required><Input type="email" required disabled={editing !== 'new'} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label={editing === 'new' ? 'Password' : 'New password'} hint="At least 10 characters." required={editing === 'new'}>
            <Input type="password" autoComplete="new-password" minLength={10} required={editing === 'new'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Role" required>
              <Select required value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })}>
                <option value="">— select —</option>
                {roles?.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </Field>
            <Field label="Language">
              <Select value={form.preferredLocale} onChange={(e) => setForm({ ...form, preferredLocale: e.target.value })}>
                {LOCALES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
              </Select>
            </Field>
          </div>
          {editing !== 'new' && (
            <label className="flex items-center gap-2.5 text-sm font-medium">
              <input type="checkbox" className="h-4 w-4 accent-[var(--color-terracotta)]" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Account active
            </label>
          )}
          {formError && <ErrorNote message={formError} />}
          <div className="flex justify-end gap-2 border-t border-espresso/10 pt-4">
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>
      {dialog}
    </>
  );
}
