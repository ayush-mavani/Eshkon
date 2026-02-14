/**
 * RBAC utilities
 * Server-side role checking
 * 
 * @deprecated Use lib/auth.ts instead
 * This file is kept for backward compatibility
 */

import { getCurrentUser as getAuthUser, hasPermission as checkPermission, requireRole as requireAuthRole } from '@/lib/auth';
import type { UserRole } from '@/types';

export const ROLES = {
  viewer: ['viewer', 'editor', 'publisher'],
  editor: ['editor', 'publisher'],
  publisher: ['publisher'],
} as const;

/**
 * Check if user role has permission
 */
export function hasPermission(userRole: UserRole | null, requiredRole: keyof typeof ROLES): boolean {
  if (!userRole) return false;
  return checkPermission(userRole, requiredRole);
}

/**
 * Get current user from session
 */
export async function getCurrentUser() {
  return await getAuthUser();
}

/**
 * Require role middleware helper
 */
export async function requireRole(requiredRole: keyof typeof ROLES) {
  return await requireAuthRole(requiredRole);
}

