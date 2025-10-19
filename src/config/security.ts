import { ROUTES } from '@/lib/constants';

/**
 * Role-Based Access Control rules.
 * Defines which roles can access URL prefixes.
 * The first matching rule applies.
 */
export const RBAC_RULES: Array<{ prefix: string; roles: string[] }> = [
  { prefix: ROUTES.ADMIN_USER, roles: ['ADMIN'] },
  // Example for future use:
  // { prefix: ROUTES.SETTINGS_ROOT, roles: ['ADMIN', 'PRO_MEMBER', 'FREE_USER'] },
];
