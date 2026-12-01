'use client';

import { useEffect, useState } from 'react';
import { Button, Card, ErrorNote, Field, Input, PageHeader, useAction, useApiData } from '@/components/admin/ui';
import { useAdmin } from '@/lib/admin/auth';

type Settings = {
  contact?: { address?: string; phone?: string; whatsapp?: string; email?: string };
  social?: { facebook?: string; instagram?: string };
};

function SiteSettings() {
  const { api, can } = useAdmin();
  const run = useAction();
  const { data, reload } = useApiData<Settings>(can('settings:read') ? '/admin/settings' : null);
  const [contact, setContact] = useState({ address: '', phone: '', whatsapp: '', email: '' });
  const [social, setSocial] = useState({ facebook: '', instagram: '' });
  const canEdit = can('settings:update');

  useEffect(() => {
    if (!data) return;
    setContact({ address: data.contact?.address ?? '', phone: data.contact?.phone ?? '', whatsapp: data.contact?.whatsapp ?? '', email: data.contact?.email ?? '' });
    setSocial({ facebook: data.social?.facebook ?? '', instagram: data.social?.instagram ?? '' });
  }, [data]);

  if (!can('settings:read')) return null;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Contact details">
        <div className="space-y-4">
          <Field label="Address" required><Input disabled={!canEdit} value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} /></Field>
          <Field label="Phone"><Input disabled={!canEdit} value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></Field>
          <Field label="WhatsApp (digits, with country code)"><Input disabled={!canEdit} value={contact.whatsapp} onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })} /></Field>
          <Field label="Email"><Input type="email" disabled={!canEdit} value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></Field>
          {canEdit && <Button onClick={async () => (await run(() => api('/admin/settings/contact', { method: 'PUT', body: contact }), 'Contact details saved')) && reload()}>Save contact details</Button>}
        </div>
      </Card>
      <Card title="Social links">
        <div className="space-y-4">
          <Field label="Facebook page URL"><Input type="url" disabled={!canEdit} value={social.facebook} onChange={(e) => setSocial({ ...social, facebook: e.target.value })} /></Field>
          <Field label="Instagram URL"><Input type="url" disabled={!canEdit} value={social.instagram} onChange={(e) => setSocial({ ...social, instagram: e.target.value })} /></Field>
          {canEdit && <Button onClick={async () => (await run(() => api('/admin/settings/social', { method: 'PUT', body: social }), 'Social links saved')) && reload()}>Save social links</Button>}
        </div>
      </Card>
    </div>
  );
}

function ChangePassword() {
  const { api } = useAdmin();
  const run = useAction();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const mismatch = form.confirm !== '' && form.confirm !== form.newPassword;

  async function submit() {
    if (await run(() => api('/auth/change-password', { method: 'POST', body: { currentPassword: form.currentPassword, newPassword: form.newPassword } }), 'Password changed — other sessions were signed out')) {
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    }
  }
  return (
    <Card title="Change my password" className="max-w-xl">
      <form onSubmit={(e) => (e.preventDefault(), submit())} className="space-y-4">
        <Field label="Current password"><Input type="password" autoComplete="current-password" required value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} /></Field>
        <Field label="New password" hint="At least 10 characters."><Input type="password" autoComplete="new-password" minLength={10} required value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} /></Field>
        <Field label="Repeat new password"><Input type="password" autoComplete="new-password" required value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} /></Field>
        {mismatch && <ErrorNote message="Passwords do not match." />}
        <Button type="submit" disabled={mismatch || !form.newPassword}>Change password</Button>
      </form>
    </Card>
  );
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" subtitle="Site-wide contact details and your own account." />
      <div className="space-y-6">
        <SiteSettings />
        <ChangePassword />
      </div>
    </>
  );
}
