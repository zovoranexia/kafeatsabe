'use client';

import { L, ResourceManager, yesNo, type ResourceConfig } from '@/components/admin/ResourceManager';

const cfg: ResourceConfig = {
  title: 'Business & export services',
  singular: 'service',
  subtitle: 'Cards on the Our Business page (wholesale, export, farmer partnerships …).',
  endpoint: '/admin/services',
  resource: 'services',
  defaults: { title: {}, description: {}, slug: '', icon: '', sortOrder: 0, isActive: true },
  fields: [
    { key: 'title', label: 'Title', type: 'localized', required: true },
    { key: 'description', label: 'Description', type: 'localizedLong', required: true },
    { key: 'slug', label: 'Slug', type: 'slug', required: true },
    { key: 'icon', label: 'Icon name', type: 'text', hint: 'optional label for future use' },
    { key: 'sortOrder', label: 'Sort order', type: 'number' },
    { key: 'isActive', label: 'Visible on site', type: 'bool' },
  ],
  columns: [
    { header: 'Service', cell: (r) => <strong>{L(r.title)}</strong> },
    { header: 'Order', cell: (r) => r.sortOrder },
    { header: 'Visible', cell: (r) => yesNo(r.isActive) },
  ],
};

export default function ServicesAdminPage() {
  return <ResourceManager cfg={cfg} />;
}
