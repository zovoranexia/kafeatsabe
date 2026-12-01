/** Granular `resource:action` RBAC shared by the API guards, the seed and the backoffice UI. */

export const RESOURCES = [
  'scenes',
  'media',
  'menu',
  'events',
  'locations',
  'services',
  'inquiries',
  'translations',
  'settings',
  'users',
  'roles',
  'audit',
] as const;

export const ACTIONS = ['read', 'create', 'update', 'delete'] as const;

export type Resource = (typeof RESOURCES)[number];
export type Action = (typeof ACTIONS)[number];
export type PermissionKey = `${Resource}:${Action}`;

/** Audit logs are append-only: only `read` exists. Inquiries are created by the public, not by staff. */
const EXCLUDED: PermissionKey[] = [
  'audit:create',
  'audit:update',
  'audit:delete',
  'inquiries:create',
];

export const ALL_PERMISSIONS: PermissionKey[] = RESOURCES.flatMap((r) =>
  ACTIONS.map((a) => `${r}:${a}` as PermissionKey),
).filter((p) => !EXCLUDED.includes(p));

const CONTENT: Resource[] = ['scenes', 'media', 'menu', 'events', 'locations', 'services', 'translations'];

const perms = (resources: Resource[], actions: readonly Action[]) =>
  resources.flatMap((r) => actions.map((a) => `${r}:${a}` as PermissionKey)).filter((p) => ALL_PERMISSIONS.includes(p));

export interface RoleDefinition {
  name: string;
  description: string;
  permissions: PermissionKey[];
}

export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    name: 'SUPER_ADMIN',
    description: 'Full access, including users, roles and audit logs.',
    permissions: ALL_PERMISSIONS,
  },
  {
    name: 'ADMIN',
    description: 'Manages all content, inquiries and staff accounts (cannot edit roles).',
    permissions: [
      ...perms(CONTENT, ACTIONS),
      ...perms(['inquiries', 'settings'], ['read', 'update', 'delete']),
      ...perms(['users'], ['read', 'create', 'update']),
      'roles:read',
      'audit:read',
    ],
  },
  {
    name: 'EDITOR',
    description: 'Creates and edits site content and translations (no deletes, no staff management).',
    permissions: [...perms(CONTENT, ['read', 'create', 'update']), 'inquiries:read'],
  },
  {
    name: 'SUPPORT',
    description: 'Handles contact, wholesale and export inquiries.',
    permissions: ['inquiries:read', 'inquiries:update', 'events:read', 'menu:read', 'locations:read'],
  },
  {
    name: 'VIEWER',
    description: 'Read-only access to content and inquiries.',
    permissions: [...perms(CONTENT, ['read']), 'inquiries:read'],
  },
];

export function hasPermission(granted: readonly string[] | undefined, required: PermissionKey): boolean {
  return !!granted && (granted.includes(required) || granted.includes('*'));
}
