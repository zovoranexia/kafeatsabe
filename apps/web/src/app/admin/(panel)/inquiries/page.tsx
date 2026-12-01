'use client';

import { useState } from 'react';
import { Badge, Button, Empty, ErrorNote, Field, Input, Modal, PageHeader, Select, Spinner, Table, Td, Textarea, useAction, useApiData, useConfirm } from '@/components/admin/ui';
import { diliDate } from '@/components/admin/ResourceManager';
import { useAdmin } from '@/lib/admin/auth';

interface Inquiry {
  id: string;
  type: 'CONTACT' | 'WHOLESALE' | 'EXPORT';
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  country: string | null;
  message: string;
  locale: string;
  status: 'NEW' | 'IN_PROGRESS' | 'RESOLVED' | 'SPAM';
  internalNote: string | null;
  createdAt: string;
  handledBy: { name: string } | null;
}

const PAGE = 25;
const tone = { NEW: 'amber', IN_PROGRESS: 'blue', RESOLVED: 'green', SPAM: 'red' } as const;

export default function InquiriesPage() {
  const { api, can } = useAdmin();
  const run = useAction();
  const { confirm, dialog } = useConfirm();
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const [skip, setSkip] = useState(0);
  const query = `/admin/inquiries?take=${PAGE}&skip=${skip}${status ? `&status=${status}` : ''}${type ? `&type=${type}` : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`;
  const { data, loading, error, reload } = useApiData<{ items: Inquiry[]; total: number }>(query);
  const [open, setOpen] = useState<Inquiry | null>(null);
  const [draft, setDraft] = useState({ status: 'NEW', internalNote: '' });

  const show = (i: Inquiry) => {
    setOpen(i);
    setDraft({ status: i.status, internalNote: i.internalNote ?? '' });
  };
  const save = async () => {
    if (!open) return;
    if (await run(() => api(`/admin/inquiries/${open.id}`, { method: 'PATCH', body: draft }), 'Inquiry updated')) {
      setOpen(null);
      reload();
    }
  };
  const remove = async (i: Inquiry) => {
    if (!(await confirm(`Delete the inquiry from ${i.name}?`))) return;
    if (await run(() => api(`/admin/inquiries/${i.id}`, { method: 'DELETE' }), 'Deleted')) {
      setOpen(null);
      reload();
    }
  };

  return (
    <>
      <PageHeader title="Inquiries" subtitle="Contact, wholesale and export messages from the public site. Times are Dili time." />
      <div className="mb-5 flex flex-wrap gap-3">
        <Input placeholder="Search name, email, company…" className="max-w-xs" value={q} onChange={(e) => (setQ(e.target.value), setSkip(0))} />
        <Select className="w-44" value={status} onChange={(e) => (setStatus(e.target.value), setSkip(0))}>
          <option value="">All statuses</option><option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="SPAM">Spam</option>
        </Select>
        <Select className="w-44" value={type} onChange={(e) => (setType(e.target.value), setSkip(0))}>
          <option value="">All types</option><option value="CONTACT">Contact</option><option value="WHOLESALE">Wholesale</option><option value="EXPORT">Export</option>
        </Select>
      </div>
      {loading && !data && <Spinner />}
      {error && <ErrorNote message={error} />}
      {data && data.items.length === 0 && <Empty>No inquiries match.</Empty>}
      {data && data.items.length > 0 && (
        <>
          <Table head={['Received (Dili)', 'From', 'Type', 'Status', 'Language', '']}>
            {data.items.map((i) => (
              <tr key={i.id} className="cursor-pointer hover:bg-espresso/[0.025]" onClick={() => show(i)}>
                <Td className="whitespace-nowrap text-xs">{diliDate(i.createdAt)}</Td>
                <Td><strong>{i.name}</strong><span className="block text-xs text-espresso/55">{i.company ? `${i.company} · ` : ''}{i.email}</span></Td>
                <Td><Badge tone="blue">{i.type}</Badge></Td>
                <Td><Badge tone={tone[i.status]}>{i.status.replace('_', ' ')}</Badge></Td>
                <Td className="uppercase">{i.locale}</Td>
                <Td className="text-right"><Button variant="ghost" className="!px-2.5 !py-1">Open</Button></Td>
              </tr>
            ))}
          </Table>
          <div className="mt-4 flex items-center justify-between text-sm text-espresso/60">
            <span>{skip + 1}–{Math.min(skip + PAGE, data.total)} of {data.total}</span>
            <div className="flex gap-2">
              <Button variant="ghost" disabled={skip === 0} onClick={() => setSkip(Math.max(0, skip - PAGE))}>← Prev</Button>
              <Button variant="ghost" disabled={skip + PAGE >= data.total} onClick={() => setSkip(skip + PAGE)}>Next →</Button>
            </div>
          </div>
        </>
      )}

      <Modal open={!!open} wide title={open ? `Inquiry from ${open.name}` : ''} onClose={() => setOpen(null)}>
        {open && (
          <div className="space-y-5">
            <dl className="grid grid-cols-[7rem_1fr] gap-y-1.5 text-sm">
              <dt className="text-espresso/55">Received</dt><dd>{diliDate(open.createdAt)} (Dili)</dd>
              <dt className="text-espresso/55">Email</dt><dd><a className="text-terracotta underline" href={`mailto:${open.email}`}>{open.email}</a></dd>
              {open.phone && (<><dt className="text-espresso/55">Phone</dt><dd>{open.phone}</dd></>)}
              {open.company && (<><dt className="text-espresso/55">Company</dt><dd>{open.company}</dd></>)}
              {open.country && (<><dt className="text-espresso/55">Country</dt><dd>{open.country}</dd></>)}
              <dt className="text-espresso/55">Language</dt><dd className="uppercase">{open.locale}</dd>
              {open.handledBy && (<><dt className="text-espresso/55">Handled by</dt><dd>{open.handledBy.name}</dd></>)}
            </dl>
            <div className="whitespace-pre-wrap rounded-xl border border-espresso/12 bg-white p-4 text-sm leading-relaxed">{open.message}</div>
            {can('inquiries:update') && (
              <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
                <Field label="Status">
                  <Select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
                    <option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="SPAM">Spam</option>
                  </Select>
                </Field>
                <Field label="Internal note (never shown publicly)"><Textarea value={draft.internalNote} onChange={(e) => setDraft({ ...draft, internalNote: e.target.value })} /></Field>
              </div>
            )}
            <div className="flex justify-between border-t border-espresso/10 pt-4">
              {can('inquiries:delete') ? <Button variant="ghost" className="!text-red-700" onClick={() => remove(open)}>Delete</Button> : <span />}
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setOpen(null)}>Close</Button>
                {can('inquiries:update') && <Button onClick={save}>Save</Button>}
              </div>
            </div>
          </div>
        )}
      </Modal>
      {dialog}
    </>
  );
}
