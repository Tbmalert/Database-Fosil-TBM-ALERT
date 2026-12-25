import { NextResponse, type NextRequest } from "next/server";

/**
 * Middleware hanya cek keberadaan cookie (cepat).
 * Verifikasi asli ada di server pada setiap halaman dan API (lib/auth.ts).
 */
export function middleware(req: NextRequest) {
  const adaCookie = req.cookies.has("sesi");
  const keLogin = req.nextUrl.pathname === "/login";

  if (!adaCookie && !keLogin) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (adaCookie && keLogin) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // API tidak lewat middleware: cek sesi dilakukan di dalam route.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
