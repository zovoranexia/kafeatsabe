'use client';

import { useState } from 'react';
import { L, ResourceManager, yesNo, type ResourceConfig } from '@/components/admin/ResourceManager';
import { money } from '@/components/admin/format';

const categories: ResourceConfig = {
  title: 'Menu categories',
  singular: 'category',
  subtitle: 'Groups shown on the public menu page, in this order.',
  endpoint: '/admin/menu/categories',
  resource: 'menu',
  defaults: { name: {}, slug: '', sortOrder: 0, isActive: true },
  fields: [
    { key: 'name', label: 'Name', type: 'localized', required: true },
    { key: 'slug', label: 'Slug', type: 'slug', required: true, hint: 'lowercase-with-dashes, used in anchors' },
    { key: 'sortOrder', label: 'Sort order', type: 'number' },
    { key: 'isActive', label: 'Visible on site', type: 'bool' },
  ],
  columns: [
    { header: 'Name', cell: (r) => <strong>{L(r.name)}</strong> },
    { header: 'Items', cell: (r) => r._count?.items ?? 0 },
    { header: 'Order', cell: (r) => r.sortOrder },
    { header: 'Visible', cell: (r) => yesNo(r.isActive) },
  ],
};

const items: ResourceConfig = {
  title: 'Menu items',
  singular: 'item',
  subtitle: 'Prices are in USD ($).',
  endpoint: '/admin/menu/items',
  resource: 'menu',
  defaults: { name: {}, description: {}, slug: '', categoryId: '', price: '', sortOrder: 0, isAvailable: true, isFeatured: false, imageUrl: '' },
  fields: [
    { key: 'categoryId', label: 'Category', type: 'select', required: true, lookup: { endpoint: '/admin/menu/categories', label: (r) => L(r.name) } },
    { key: 'name', label: 'Name', type: 'localized', required: true },
    { key: 'description', label: 'Description', type: 'localizedLong' },
    { key: 'slug', label: 'Slug', type: 'slug', required: true },
    { key: 'price', label: 'Price (USD)', type: 'decimal', required: true },
    { key: 'imageUrl', label: 'Image URL', type: 'url', hint: 'Upload in Media & frames, then paste the /uploads/… URL' },
    { key: 'sortOrder', label: 'Sort order', type: 'number' },
    { key: 'isAvailable', label: 'Available', type: 'bool' },
    { key: 'isFeatured', label: 'Featured on the home page', type: 'bool' },
  ],
  columns: [
    { header: 'Item', cell: (r) => <strong>{L(r.name)}</strong> },
    { header: 'Category', cell: (r) => L(r.category?.name) },
    { header: 'Price', cell: (r) => money(Number(r.price)) },
    { header: 'Available', cell: (r) => yesNo(r.isAvailable) },
    { header: 'Featured', cell: (r) => yesNo(r.isFeatured) },
  ],
};

export default function MenuAdminPage() {
  const [tab, setTab] = useState<'items' | 'categories'>('items');
  return (
    <>
      <div className="mb-6 inline-flex rounded-lg border border-espresso/15 bg-white/60 p-1 text-sm font-semibold">
        {(['items', 'categories'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-md px-4 py-1.5 capitalize ${tab === t ? 'bg-espresso text-cream' : 'text-espresso/70'}`}>
            {t}
          </button>
        ))}
      </div>
      <ResourceManager key={tab} cfg={tab === 'items' ? items : categories} />
    </>
  );
}
