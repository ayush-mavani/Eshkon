/**
 * Authentication utilities
 * Server-side authentication and session management
 */

import { cookies } from 'next/headers';
import type { UserRole } from '@/types';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  password: string; // In production, this should be hashed
}

// Mock user database (in production, use a real database)
const USERS: User[] = [
  {
    id: '1',
    username: 'viewer',
    email: 'viewer@example.com',
    role: 'viewer',
    password: 'viewer123', // In production, use bcrypt hashed passwords
  },
  {
    id: '2',
    username: 'editor',
    email: 'editor@example.com',
    role: 'editor',
    password: 'editor123',
  },
  {
    id: '3',
    username: 'publisher',
    email: 'publisher@example.com',
    role: 'publisher',
    password: 'publisher123',
  },
];

const SESSION_COOKIE = 'page-studio-session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/**
 * Authenticate user with username and password
 */
export async function authenticate(username: string, password: string): Promise<User | null> {
  const user = USERS.find(u => u.username === username && u.password === password);
  return user || null;
}

/**
 * Create session for authenticated user
 */
export async function createSession(userId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  });
}

/**
 * Get current user from session
 */
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  
  if (!sessionId) {
    return null;
  }

  const user = USERS.find(u => u.id === sessionId);
  return user || null;
}

/**
 * Destroy session (logout)
 */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/**
 * Check if user has required role
 */
export function hasPermission(userRole: UserRole | null, requiredRole: 'viewer' | 'editor' | 'publisher'): boolean {
  if (!userRole) return false;
  
  const ROLES = {
    viewer: ['viewer', 'editor', 'publisher'],
    editor: ['editor', 'publisher'],
    publisher: ['publisher'],
  };
  
  return (ROLES[requiredRole] as readonly string[]).includes(userRole);
}

/**
 * Require role - throws error if user doesn't have permission
 */
export async function requireRole(requiredRole: 'viewer' | 'editor' | 'publisher'): Promise<User> {
  const user = await getCurrentUser();
  
  if (!user) {
    throw new Error('Authentication required');
  }
  
  if (!hasPermission(user.role, requiredRole)) {
    throw new Error(`Insufficient permissions. Required: ${requiredRole}, Current: ${user.role}`);
  }
  
  return user;
}

