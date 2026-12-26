import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase-admin";
import { peranDariClaims } from "@/lib/roles";
import { COOKIE, SESI_HARI } from "@/lib/auth";
import { catatLog } from "@/lib/sheets";
import { catatGagal, resetKunci, sisaTunggu } from "@/lib/login-limit";

/**
 * POST /api/session  → tukar ID token Firebase dengan cookie sesi.
 * DELETE /api/session → logout (hapus cookie).
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const idToken = body?.idToken;
  const login = typeof body?.login === "string" ? body.login.trim() : "";
  if (typeof idToken !== "string" || !idToken) {
    return Response.json({ pesan: "idToken wajib" }, { status: 400 });
  }
  const tunggu = sisaTunggu(login);
  if (tunggu > 0) {
    return Response.json(
      { pesan: `Terlalu banyak percobaan. Coba lagi dalam ${tunggu} detik.` },
      { status: 429, headers: { "Retry-After": String(tunggu) } },
    );
  }
  try {
    const d = await adminAuth().verifyIdToken(idToken, true);
    const peran = peranDariClaims(d);
    /** Label log: nama asli bila ada (akun ALERT), selain itu email. */
    const oleh = (d.name && d.name.trim()) || d.email || login || "?";
    if (!peran) {
      await catatLog(oleh, "login-ditolak", "akses", "", "", "Akun belum punya peran");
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
    await catatLog(oleh, "login", "akses");
    resetKunci(login);
    return Response.json({ peran, email: d.email ?? "" });
  } catch {
    catatGagal(login);
    await catatLog(login || "?", "login-gagal", "akses", "", "", "Username atau password salah");
    return Response.json({ pesan: "Token tidak valid" }, { status: 401 });
  }
}

export async function DELETE() {
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
