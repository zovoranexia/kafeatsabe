'use client';

import { Badge } from '@/components/admin/ui';
import { diliDate, L, ResourceManager, type ResourceConfig } from '@/components/admin/ResourceManager';

const cfg: ResourceConfig = {
  title: 'Events',
  singular: 'event',
  subtitle: 'Only published events appear on the site. Enter times in Dili time — they are stored as UTC and shown in Dili time to every visitor.',
  endpoint: '/admin/events',
  resource: 'events',
  defaults: { title: {}, description: {}, slug: '', startsAt: '', endsAt: '', venue: '', imageUrl: '', isPublished: false },
  fields: [
    { key: 'title', label: 'Title', type: 'localized', required: true },
    { key: 'description', label: 'Description', type: 'localizedLong' },
    { key: 'slug', label: 'Slug', type: 'slug', required: true },
    { key: 'startsAt', label: 'Starts', type: 'datetime', required: true },
    { key: 'endsAt', label: 'Ends', type: 'datetime' },
    { key: 'venue', label: 'Venue', type: 'text' },
    { key: 'imageUrl', label: 'Image URL', type: 'url' },
    { key: 'isPublished', label: 'Published', type: 'bool', hint: 'visible on the public Events page' },
  ],
  columns: [
    { header: 'Event', cell: (r) => <strong>{L(r.title)}</strong> },
    { header: 'Starts (Dili)', cell: (r) => diliDate(r.startsAt) },
    { header: 'Ends (Dili)', cell: (r) => diliDate(r.endsAt) },
    { header: 'Status', cell: (r) => <Badge tone={r.isPublished ? 'green' : 'amber'}>{r.isPublished ? 'Published' : 'Draft'}</Badge> },
  ],
};

export default function EventsAdminPage() {
  return <ResourceManager cfg={cfg} />;
}
