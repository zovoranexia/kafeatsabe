import { createCrudController } from './crud.factory';

export const MenuCategoriesController = createCrudController({
  path: 'menu/categories',
  tag: 'menu categories',
  resource: 'menu',
  label: 'menu_category',
  delegate: (p) => p.menuCategory,
  orderBy: { sortOrder: 'asc' },
  include: { _count: { select: { items: true } } },
  fields: {
    slug: { type: 'slug', required: true, max: 80 },
    name: { type: 'localized', required: true, max: 120 },
    sortOrder: { type: 'int', min: 0, max: 9999 },
    isActive: { type: 'bool' },
  },
});

export const MenuItemsController = createCrudController({
  path: 'menu/items',
  tag: 'menu items',
  resource: 'menu',
  label: 'menu_item',
  delegate: (p) => p.menuItem,
  orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
  include: { category: { select: { id: true, slug: true, name: true } } },
  fields: {
    categoryId: { type: 'string', required: true, max: 40 },
    slug: { type: 'slug', required: true, max: 80 },
    name: { type: 'localized', required: true, max: 120 },
    description: { type: 'localized', max: 600 },
    price: { type: 'decimal', required: true, min: 0, max: 9999 },
    imageUrl: { type: 'url', max: 500 },
    isAvailable: { type: 'bool' },
    isFeatured: { type: 'bool' },
    sortOrder: { type: 'int', min: 0, max: 9999 },
  },
});

export const EventsController = createCrudController({
  path: 'events',
  tag: 'events',
  resource: 'events',
  label: 'event',
  delegate: (p) => p.event,
  orderBy: { startsAt: 'desc' },
  fields: {
    slug: { type: 'slug', required: true, max: 80 },
    title: { type: 'localized', required: true, max: 160 },
    description: { type: 'localized', max: 3000 },
    startsAt: { type: 'date', required: true },
    endsAt: { type: 'date' },
    venue: { type: 'string', max: 200 },
    imageUrl: { type: 'url', max: 500 },
    isPublished: { type: 'bool' },
  },
});

export const LocationsController = createCrudController({
  path: 'locations',
  tag: 'locations',
  resource: 'locations',
  label: 'location',
  delegate: (p) => p.location,
  orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
  fields: {
    slug: { type: 'slug', required: true, max: 80 },
    name: { type: 'localized', required: true, max: 160 },
    address: { type: 'string', required: true, max: 300 },
    city: { type: 'string', max: 100 },
    country: { type: 'string', max: 100 },
    phone: { type: 'string', max: 40 },
    whatsapp: { type: 'string', max: 40 },
    email: { type: 'email', max: 200 },
    latitude: { type: 'float', min: -90, max: 90 },
    longitude: { type: 'float', min: -180, max: 180 },
    mapUrl: { type: 'url', max: 800 },
    hoursNote: { type: 'localized', max: 300 },
    isPrimary: { type: 'bool' },
    isActive: { type: 'bool' },
    sortOrder: { type: 'int', min: 0, max: 9999 },
  },
});

export const ServicesController = createCrudController({
  path: 'services',
  tag: 'business services',
  resource: 'services',
  label: 'service',
  delegate: (p) => p.businessService,
  orderBy: { sortOrder: 'asc' },
  fields: {
    slug: { type: 'slug', required: true, max: 80 },
    title: { type: 'localized', required: true, max: 160 },
    description: { type: 'localized', required: true, max: 3000 },
    icon: { type: 'string', max: 40 },
    sortOrder: { type: 'int', min: 0, max: 9999 },
    isActive: { type: 'bool' },
  },
});
