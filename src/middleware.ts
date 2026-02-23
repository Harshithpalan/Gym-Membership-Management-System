import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Redirect legacy login to login-simple
  if (pathname === "/login") {
    return NextResponse.redirect(new URL("/login-simple", req.url))
  }

  // Public routes that don't require authentication
  const publicRoutes = ["/login-simple", "/api/auth", "/api/seed"]

  // Check if current path is a public route or starts with a public route
  const isPublicRoute = publicRoutes.some(route =>
    pathname === route || pathname.startsWith(route)
  )

  // Get session from cookie
  const sessionCookie = req.cookies.get('gym-session')
  const isLoggedIn = !!sessionCookie

  if (!isPublicRoute && !isLoggedIn) {
    // Redirect to simple login if not authenticated
    return NextResponse.redirect(new URL("/login-simple", req.url))
  }

  // If logged in and on login page, redirect to dashboard
  if (isLoggedIn && (pathname === "/login" || pathname === "/login-simple")) {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
