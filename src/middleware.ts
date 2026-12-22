import { NextRequest, NextResponse } from "next/server";
import { PRIVATE_PREFIXES as PROTECTED_ROUTES, signInAddress } from "./lib/auth/next-path";

const isDev = process.env.NODE_ENV === "development";

function originOf(url: string | undefined): string {
  try {
    return new URL(url || "http://localhost:5000").origin;
  } catch {
    return "";
  }
}

const directive = (name: string, ...sources: Array<string | false>) =>
  [name, ...sources.filter(Boolean)].join(" ");

// 'unsafe-eval' and the WebSocket sources exist only under `next dev` (tooling and HMR).
const CONTENT_SECURITY_POLICY =
  [
    "default-src 'self'",
    directive("script-src", "'self'", "'unsafe-inline'", isDev && "'unsafe-eval'"),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    directive(
      "connect-src",
      "'self'",
      originOf(process.env.NEXT_PUBLIC_API_BASE_URL),
      "https://www.youtube.com",
      isDev && "ws://localhost:*",
      isDev && "ws://127.0.0.1:*"
    ),
    "frame-src 'self' https://www.youtube-nocookie.com",
    // What the page never does. `default-src` does not stand in for these three.
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
  ].join("; ") + ";";

/** The same policy on every answer of the middleware: a page, the 404 and each redirect. */
function withPolicy(response: NextResponse): NextResponse {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "origin-when-cross-origin");
  response.headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY);
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Handle trailing slashes - redirect to non-trailing slash version
  if (pathname !== "/" && pathname.endsWith("/")) {
    // Never `new URL(path, …)`: a path that starts with two slashes would be read as another site.
    const withoutSlash = request.nextUrl.clone();
    withoutSlash.pathname = pathname.slice(0, -1);
    withoutSlash.search = "";
    return withPolicy(NextResponse.redirect(withoutSlash));
  }

  // Handle common typos and redirects
  const redirects: Record<string, string> = {
    "/home": "/",
    "/index": "/",
    "/main": "/",
    "/dashboard/": "/dashboard",
    "/wallet/": "/wallet",
  };

  if (redirects[pathname]) {
    return withPolicy(NextResponse.redirect(new URL(redirects[pathname], request.url)));
  }

  // Handle legacy routes or common misspellings
  if (pathname.startsWith("/submission/")) {
    // Redirect /submission/ to /submissions/
    const newPath = pathname.replace("/submission/", "/submissions/");
    return withPolicy(NextResponse.redirect(new URL(newPath, request.url)));
  }

  // Check if it's a protected route
  const isProtectedRoute = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // For protected routes, check session cookies.
  // refresh_token is HttpOnly (set by API), sv_session is non-HttpOnly (set by frontend JS).
  // Either is sufficient to let the request through — the client will verify the actual
  // session via POST /auth/refresh on mount and redirect if invalid.
  if (isProtectedRoute) {
    const hasSession =
      request.cookies.get("refresh_token")?.value ||
      request.cookies.get("sv_session")?.value ||
      request.cookies.get("auth_token")?.value; // legacy fallback

    if (!hasSession) {
      // The place goes along, so that signing in returns to it.
      return withPolicy(
        NextResponse.redirect(new URL(signInAddress(pathname + request.nextUrl.search), request.url))
      );
    }
  }

  return withPolicy(NextResponse.next());
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
