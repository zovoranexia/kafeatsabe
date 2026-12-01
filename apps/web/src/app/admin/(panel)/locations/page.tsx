'use client';

import { L, ResourceManager, yesNo, type ResourceConfig } from '@/components/admin/ResourceManager';

const cfg: ResourceConfig = {
  title: 'Locations',
  singular: 'location',
  subtitle: 'Shown on Find Us. The live Open/Closed badge always follows the Asia/Dili schedule (Mon–Sun 06:00–22:00).',
  endpoint: '/admin/locations',
  resource: 'locations',
  defaults: { name: {}, slug: '', address: '', city: 'Dili', country: 'Timor-Leste', phone: '', whatsapp: '', email: '', mapUrl: '', hoursNote: {}, isPrimary: false, isActive: true, sortOrder: 0 },
  fields: [
    { key: 'name', label: 'Name', type: 'localized', required: true },
    { key: 'slug', label: 'Slug', type: 'slug', required: true },
    { key: 'address', label: 'Street address', type: 'text', required: true },
    { key: 'city', label: 'City', type: 'text' },
    { key: 'country', label: 'Country', type: 'text' },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'whatsapp', label: 'WhatsApp number', type: 'text', hint: 'digits with country code, e.g. +67077007259' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'latitude', label: 'Latitude', type: 'float' },
    { key: 'longitude', label: 'Longitude', type: 'float' },
    { key: 'mapUrl', label: 'Directions link', type: 'url', hint: 'e.g. a Google Maps share link' },
    { key: 'hoursNote', label: 'Opening hours text', type: 'localized' },
    { key: 'sortOrder', label: 'Sort order', type: 'number' },
    { key: 'isPrimary', label: 'Primary location', type: 'bool' },
    { key: 'isActive', label: 'Visible on site', type: 'bool' },
  ],
  columns: [
    { header: 'Name', cell: (r) => <strong>{L(r.name)}</strong> },
    { header: 'Address', cell: (r) => `${r.address}, ${r.city}` },
    { header: 'Primary', cell: (r) => yesNo(r.isPrimary) },
    { header: 'Visible', cell: (r) => yesNo(r.isActive) },
  ],
};

export default function LocationsAdminPage() {
  return <ResourceManager cfg={cfg} />;
}
