'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { formatDiliDateTime, type PermissionKey } from '@kafe/shared';
import { useAdmin } from '@/lib/admin/auth';
import { Logo } from '@/components/Logo';
import { Button } from './ui';

interface NavItem {
  href: string;
  label: string;
  perm?: PermissionKey;
}

const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Overview', items: [{ href: '/admin', label: 'Dashboard' }] },
  {
    group: 'Content',
    items: [
      { href: '/admin/scenes', label: 'Scroll scenes', perm: 'scenes:read' },
      { href: '/admin/menu', label: 'Menu', perm: 'menu:read' },
      { href: '/admin/events', label: 'Events', perm: 'events:read' },
      { href: '/admin/locations', label: 'Locations', perm: 'locations:read' },
      { href: '/admin/services', label: 'Business & export', perm: 'services:read' },
      { href: '/admin/media', label: 'Media & frames', perm: 'media:read' },
      { href: '/admin/translations', label: 'Translations', perm: 'translations:read' },
    ],
  },
  { group: 'Inbox', items: [{ href: '/admin/inquiries', label: 'Inquiries', perm: 'inquiries:read' }] },
  {
    group: 'System',
    items: [
      { href: '/admin/users', label: 'Users', perm: 'users:read' },
      { href: '/admin/roles', label: 'Roles & permissions', perm: 'roles:read' },
      { href: '/admin/audit', label: 'Audit log', perm: 'audit:read' },
      { href: '/admin/settings', label: 'Settings' },
    ],
  },
];

function DiliClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return <span className="text-xs text-espresso/55">{now ? `${formatDiliDateTime(now, 'en')} · Dili` : ''}</span>;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, status, can, logout } = useAdmin();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  if (status !== 'authed' || !user) {
    return <p className="p-10 text-sm text-espresso/60">{status === 'anon' ? 'Redirecting to sign in…' : 'Loading…'}</p>;
  }

  const sidebar = (
    <nav aria-label="Backoffice" className="flex h-full flex-col gap-6 overflow-y-auto p-5">
      <Link href="/admin" className="flex items-center gap-2.5 font-display text-2xl font-semibold">
        <Logo size={36} />
        <span>Kafe <span className="text-terracotta">Atsabe</span></span>
        <span className="ml-2 align-middle text-[0.6rem] font-bold uppercase tracking-[0.2em] text-espresso/45">Admin</span>
      </Link>
      {NAV.map((g) => {
        const items = g.items.filter((i) => !i.perm || can(i.perm));
        if (!items.length) return null;
        return (
          <div key={g.group}>
            <p className="mb-2 px-3 text-[0.62rem] font-bold uppercase tracking-[0.22em] text-espresso/40">{g.group}</p>
            <ul className="space-y-0.5">
              {items.map((i) => {
                const active = i.href === '/admin' ? pathname === '/admin' : pathname.startsWith(i.href);
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      aria-current={active ? 'page' : undefined}
                      className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${active ? 'bg-espresso text-cream' : 'text-espresso/75 hover:bg-espresso/8'}`}
                    >
                      {i.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      <div className="mt-auto border-t border-espresso/10 pt-4 text-xs">
        <p className="font-semibold text-espresso">{user.name}</p>
        <p className="text-espresso/55">{user.email}</p>
        <p className="mt-1 inline-block rounded bg-espresso/8 px-1.5 py-0.5 font-bold tracking-wider text-espresso/65">{user.role}</p>
        <div className="mt-3 flex gap-2">
          <Button variant="ghost" className="!px-2.5 !py-1 !text-xs" onClick={logout}>
            Sign out
          </Button>
          <a href="/en" target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-lg border border-espresso/20 px-2.5 py-1 text-xs font-semibold hover:bg-espresso/5">
            View site ↗
          </a>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-espresso/10 bg-cream lg:block">{sidebar}</aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-espresso/10 bg-cream/90 px-4 py-3 backdrop-blur sm:px-8">
          <button className="rounded-lg border border-espresso/20 px-3 py-1.5 text-sm font-semibold lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            ☰ Menu
          </button>
          <DiliClock />
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-espresso/40" />
          <aside className="relative h-full w-72 bg-cream shadow-xl" onClick={(e) => e.stopPropagation()}>
            {sidebar}
          </aside>
        </div>
      )}
    </div>
  );
}
