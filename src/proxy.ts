import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";
import { refreshSupabaseSession } from "./lib/supabase-session";

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  // Implement country-based locale detection if no preference is saved
  if (!request.cookies.has("NEXT_LOCALE")) {
    const country = request.headers.get("x-vercel-ip-country");
    if (country === "BD") {
      request.cookies.set("NEXT_LOCALE", "bn");
    } else if (country === "SA") {
      request.cookies.set("NEXT_LOCALE", "ar");
    }
  }

  // 1. Run the i18n middleware
  const response = intlMiddleware(request);

  // 2. Refresh Supabase session
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
    return response;
  return await refreshSupabaseSession(request, response);
}

export const config = {
  // Match only internationalized pathnames
  matcher: [
    // Match all internationalized pathnames
    "/",
    "/(ar|bn|en)/:path*",

    // Match all request paths except for the ones starting with:
    // - _next/static (static files)
    // - _next/image (image optimization files)
    // - favicon.ico (favicon file)
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
