import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Protect admin pages from unauthenticated access by checking presence of admin_token cookie.
// This prevents users from simply typing an /admin URL to bypass the client-side guard.

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Only protect the admin app routes (not the login page or API routes)
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login') && !pathname.startsWith('/api')) {
    const token = req.cookies.get('admin_token')?.value
    if (!token) {
      const loginUrl = new URL('/admin/login', req.url)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*']
}
