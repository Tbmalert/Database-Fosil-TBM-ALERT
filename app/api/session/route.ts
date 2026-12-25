import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase-admin";
import { peranDariClaims } from "@/lib/roles";
import { COOKIE, SESI_HARI } from "@/lib/auth";

/**
 * POST /api/session  → tukar ID token Firebase dengan cookie sesi.
 * DELETE /api/session → logout (hapus cookie).
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const idToken = body?.idToken;
  if (typeof idToken !== "string" || !idToken) {
    return Response.json({ pesan: "idToken wajib" }, { status: 400 });
  }
  try {
    const d = await adminAuth().verifyIdToken(idToken, true);
    const peran = peranDariClaims(d);
    if (!peran) {
      return Response.json({ pesan: "Akun ini belum punya peran. Hubungi super admin." }, { status: 403 });
    }
    const cookieSesi = await adminAuth().createSessionCookie(idToken, {
      expiresIn: SESI_HARI * 24 * 60 * 60 * 1000,
    });
    (await cookies()).set(COOKIE, cookieSesi, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESI_HARI * 24 * 60 * 60,
    });
    return Response.json({ peran, email: d.email ?? "" });
  } catch {
    return Response.json({ pesan: "Token tidak valid" }, { status: 401 });
  }
}

export async function DELETE() {
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
