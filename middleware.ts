/**
 * Next.js middleware for RBAC
 * Server-side route protection
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCurrentUser, hasPermission } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (pathname === '/login' || pathname.startsWith('/api/auth/')) {
    return NextResponse.next();
  }

  // Check authentication
  const user = await getCurrentUser();

  // Redirect to login if not authenticated (except for public routes)
  if (!user && pathname !== '/login') {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Preview routes accessible to all authenticated users (viewer+)
  if (pathname.startsWith('/preview/')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  // Studio routes require editor role
  if (pathname.startsWith('/studio')) {
    if (!user || !hasPermission(user.role, 'editor')) {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  // Publish API requires publisher role
  if (pathname === '/api/publish') {
    if (!user || !hasPermission(user.role, 'publisher')) {
      return NextResponse.json(
        { error: 'Insufficient permissions. Publisher role required.' },
        { status: 403 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/studio/:path*',
    '/api/publish',
    '/api/pages/:path*',
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

