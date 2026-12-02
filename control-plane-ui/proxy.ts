import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const url = req.nextUrl.clone();

  console.log("Middleware - Token:", token);

  // If the user is not logged in
  if (!token) {
    // Return 401 for API routes
    if (url.pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    // Redirect to signin for page routes
    if (!url.pathname.startsWith("/signin") && !url.pathname.startsWith("/signup")
        && !url.pathname.startsWith("/forgot-password") && !url.pathname.startsWith("/reset-password")
        && !url.pathname.startsWith("/new-password-required")) {
      url.pathname = "/signin";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // If the user has no tenant_id, redirect to onboarding
  // if (!token.tenant_id) {
  //   if (!url.pathname.startsWith("/onboarding")) {
  //     url.pathname = "/onboarding";
  //     return NextResponse.redirect(url);
  //   }
  //   return NextResponse.next();
  // }

  // console.log("User is authenticated with tenant_id:", token.tenant_id);

  // Allow the request to continue
  return NextResponse.next();
}

// Matcher configuration
export const config = {
  matcher: [
    /*
     * Match all paths except for:
     * 1. /api/ routes
     * 2. /_next/ (Next.js internals)
     * 3. /_proxy/ (proxies for third-party services)
     * 4. Metadata files: favicon.ico, sitemap.xml, robots.txt, manifest.webmanifest, .well-known
     */
    "/((?!api/auth/|_next/|_proxy/|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|.well-known).*)",
  ],
};
