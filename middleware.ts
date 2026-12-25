import { NextResponse, type NextRequest } from "next/server";

/**
 * Middleware hanya menolak permintaan tanpa cookie (cepat).
 * Verifikasi asli ada di server pada setiap halaman dan API (lib/auth.ts).
 * Cookie yang sudah dicabut tetap lolos di sini, lalu ditolak oleh halaman.
 */
export function middleware(req: NextRequest) {
  const adaCookie = req.cookies.has("sesi");
  if (!adaCookie && req.nextUrl.pathname !== "/login") {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // API tidak lewat middleware: cek sesi dilakukan di dalam route.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
