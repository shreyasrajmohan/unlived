import { NextResponse, type NextRequest } from "next/server";

/**
 * Edge middleware — currently only adds a couple of security-related headers.
 * Auth-protected routes are handled inside each page (via getSessionUser +
 * redirect) because edge runtime can't reach postgres.
 */
export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  res.headers.set("x-frame-options", "DENY");
  res.headers.set("x-content-type-options", "nosniff");
  res.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "permissions-policy",
    "camera=(), microphone=(), geolocation=()",
  );
  return res;
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|favicon.svg|og).*)"],
};