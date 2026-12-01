import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { PermissionKey } from '@kafe/shared';
import type { AuthedRequest, AuthUser } from './auth.types';

export const IS_PUBLIC = 'isPublic';
export const PERMISSIONS = 'requiredPermissions';

/** Route needs no access token. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Route requires ALL of the given `resource:action` permissions. */
export const RequirePermissions = (...permissions: PermissionKey[]) => SetMetadata(PERMISSIONS, permissions);

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthUser => {
  return ctx.switchToHttp().getRequest<AuthedRequest>().user as AuthUser;
});

export const ClientIp = createParamDecorator((_data: unknown, ctx: ExecutionContext): string | undefined => {
  return ctx.switchToHttp().getRequest<AuthedRequest>().ip;
});
