import { NextResponse } from 'next/server';
import { verifySession, COOKIE_NAME } from './lib/session';

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // 1. Inaccessible /admin path: redirect all attempts to a 404 page
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return NextResponse.rewrite(new URL('/not-found', request.url), {
      status: 404,
    });
  }

  // 2. CSRF Protection for non-GET API routes
  if (pathname.startsWith('/api/admin') && request.method !== 'GET') {
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');

    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return new NextResponse(
            JSON.stringify({ error: 'Forbidden: CSRF check failed due to origin mismatch' }),
            { status: 403, headers: { 'content-type': 'application/json' } }
          );
        }
      } catch {
        return new NextResponse(
          JSON.stringify({ error: 'Forbidden: Malformed Origin header' }),
          { status: 403, headers: { 'content-type': 'application/json' } }
        );
      }
    }
  }

  // 3. Allow randomized admin root (/admin-portal-xyz) and login endpoints without session
  if (
    pathname === '/admin-portal-xyz' ||
    pathname === '/admin-portal-xyz/login' ||
    pathname === '/api/admin/login'
  ) {
    if (pathname === '/admin-portal-xyz/login') {
      const token = request.cookies.get(COOKIE_NAME)?.value;
      if (token) {
        const payload = await verifySession(token);
        if (payload?.role === 'owner') {
          return NextResponse.redirect(new URL('/admin-portal-xyz', request.url));
        }
      }
    }
    return NextResponse.next();
  }

  // 4. Verify session for all protected /admin-portal-xyz/:path* subroutes and /api/admin/*
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const payload = token ? await verifySession(token) : null;

  if (!payload || payload.role !== 'owner') {
    if (pathname.startsWith('/api/')) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized: Please log in first' }),
        { status: 401, headers: { 'content-type': 'application/json' } }
      );
    }
    return NextResponse.redirect(new URL('/admin-portal-xyz', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin',
    '/admin/:path*',
    '/admin-portal-xyz',
    '/admin-portal-xyz/:path*',
    '/api/admin/:path*',
  ],
};
