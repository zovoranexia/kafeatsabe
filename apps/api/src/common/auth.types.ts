import type { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  roleId: string;
  role: string;
  permissions: string[];
  preferredLocale: string;
}

export type AuthedRequest = Request & { user?: AuthUser };
