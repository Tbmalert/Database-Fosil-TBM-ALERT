import { NextResponse, type NextRequest } from "next/server";

/**
 * Middleware hanya menolak permintaan tanpa cookie (cepat).
 * Verifikasi asli ada di server pada setiap halaman dan API (lib/auth.ts).
 * Cookie yang sudah dicabut tetap lolos di sini, lalu ditolak oleh halaman.
 */
export function middleware(req: NextRequest) {
  const adaCookie = req.cookies.has("sesi");
  if (!adaCookie && req.nextUrl.pathname !== "/login" && req.nextUrl.pathname !== "/") {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // API tidak lewat middleware: cek sesi dilakukan di dalam route.
  // Manifest & ikon publik supaya browser bisa memasang PWA.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|icon-192.png|icon-512.png|apple-touch-icon.png|tbm.png|tbm-48.png|tbm-96.png|landing-hero.jpg|og.png).*)",
  ],
};
