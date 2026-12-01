'use client';

import { useState } from 'react';
import { Badge, Button, Empty, ErrorNote, PageHeader, Select, Spinner, Table, Td, useApiData } from '@/components/admin/ui';
import { diliDate } from '@/components/admin/ResourceManager';

interface Entry {
  id: string;
  createdAt: string;
  userEmail: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  meta: Record<string, unknown> | null;
  ip: string | null;
}

const PAGE = 50;
const RESOURCES = ['auth', 'user', 'role', 'scene', 'translation', 'media', 'menu_category', 'menu_item', 'event', 'location', 'service', 'inquiry', 'settings'];

export default function AuditPage() {
  const [resource, setResource] = useState('');
  const [skip, setSkip] = useState(0);
  const { data, loading, error } = useApiData<{ items: Entry[]; total: number }>(`/admin/audit?take=${PAGE}&skip=${skip}${resource ? `&resource=${resource}` : ''}`);

  return (
    <>
      <PageHeader title="Audit log" subtitle="Append-only record of sign-ins and changes. Timestamps are shown in Dili time (stored as UTC)." />
      <Select className="mb-5 w-56" value={resource} onChange={(e) => (setResource(e.target.value), setSkip(0))}>
        <option value="">All resources</option>
        {RESOURCES.map((r) => <option key={r} value={r}>{r}</option>)}
      </Select>
      {loading && !data && <Spinner />}
      {error && <ErrorNote message={error} />}
      {data && data.items.length === 0 && <Empty>No entries.</Empty>}
      {data && data.items.length > 0 && (
        <>
          <Table head={['When (Dili)', 'Who', 'Action', 'Target', 'Details', 'IP']}>
            {data.items.map((e) => (
              <tr key={e.id}>
                <Td className="whitespace-nowrap text-xs">{diliDate(e.createdAt)}</Td>
                <Td className="text-xs">{e.userEmail ?? <span className="text-espresso/40">anonymous</span>}</Td>
                <Td><Badge tone={e.action.includes('failed') ? 'red' : e.action.endsWith('delete') ? 'amber' : 'neutral'}>{e.action}</Badge></Td>
                <Td className="font-mono text-[0.7rem] text-espresso/60">{e.resource}{e.resourceId ? ` · ${e.resourceId.slice(0, 8)}` : ''}</Td>
                <Td className="max-w-[18rem] truncate font-mono text-[0.68rem] text-espresso/55" title={e.meta ? JSON.stringify(e.meta) : ''}>{e.meta ? JSON.stringify(e.meta) : ''}</Td>
                <Td className="font-mono text-[0.68rem] text-espresso/50">{e.ip}</Td>
              </tr>
            ))}
          </Table>
          <div className="mt-4 flex items-center justify-between text-sm text-espresso/60">
            <span>{skip + 1}–{Math.min(skip + PAGE, data.total)} of {data.total}</span>
            <div className="flex gap-2">
              <Button variant="ghost" disabled={skip === 0} onClick={() => setSkip(Math.max(0, skip - PAGE))}>← Newer</Button>
              <Button variant="ghost" disabled={skip + PAGE >= data.total} onClick={() => setSkip(skip + PAGE)}>Older →</Button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
