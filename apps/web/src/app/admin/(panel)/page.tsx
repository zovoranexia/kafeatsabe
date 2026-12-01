'use client';

import Link from 'next/link';
import { OpenStatus } from '@/components/OpenStatus';
import { I18nProvider } from '@/lib/i18n';
import { getDictionary } from '@kafe/shared';
import { Badge, Card, ErrorNote, PageHeader, Spinner, useApiData } from '@/components/admin/ui';
import { diliDate } from '@/components/admin/ResourceManager';
import { useAdmin } from '@/lib/admin/auth';

interface Stats {
  newInquiries: number | null;
  totalInquiries: number | null;
  menuItems: number | null;
  upcomingEvents: number | null;
  users: number | null;
  recentInquiries: { id: string; name: string; type: string; status: string; createdAt: string }[];
}

function Stat({ label, value, href }: { label: string; value: number | null; href?: string }) {
  if (value === null) return null;
  const body = (
    <div className="rounded-2xl border border-espresso/12 bg-white/70 p-5 transition hover:border-espresso/30">
      <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-espresso/50">{label}</p>
      <p className="mt-2 font-body text-4xl font-semibold tabular-nums">{value}</p>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export default function Dashboard() {
  const { user } = useAdmin();
  const { data, error, loading } = useApiData<Stats>('/admin/stats');

  return (
    <>
      <PageHeader title={`Hello, ${user?.name.split(' ')[0] ?? ''}`} subtitle="Everything on the public site is managed from here. Times are shown in Dili time (UTC+09:00)." />
      {loading && !data && <Spinner />}
      {error && <ErrorNote message={error} />}
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="New inquiries" value={data.newInquiries} href="/admin/inquiries" />
            <Stat label="All inquiries" value={data.totalInquiries} href="/admin/inquiries" />
            <Stat label="Menu items" value={data.menuItems} href="/admin/menu" />
            <Stat label="Upcoming events" value={data.upcomingEvents} href="/admin/events" />
            <Stat label="Staff accounts" value={data.users} href="/admin/users" />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            {data.recentInquiries.length > 0 && (
              <Card title="Latest inquiries" actions={<Link href="/admin/inquiries" className="text-xs font-semibold text-terracotta">View all →</Link>}>
                <ul className="divide-y divide-espresso/10">
                  {data.recentInquiries.map((i) => (
                    <li key={i.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div>
                        <p className="font-semibold">{i.name}</p>
                        <p className="text-xs text-espresso/55">{diliDate(i.createdAt)}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <Badge tone="blue">{i.type}</Badge>
                        <Badge tone={i.status === 'NEW' ? 'amber' : 'neutral'}>{i.status.replace('_', ' ')}</Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            <Card title="Café right now (Asia/Dili)">
              <I18nProvider locale="en" dict={getDictionary('en')}>
                <OpenStatus />
              </I18nProvider>
              <p className="mt-3 text-sm text-espresso/60">Mon – Sun · 06:00 – 22:00 Dili time.</p>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
