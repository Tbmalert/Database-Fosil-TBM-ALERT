import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth } from "./firebase-admin";
import { peranDariClaims, type Peran } from "./roles";

/** Nama cookie sesi. HttpOnly, Secure, SameSite=Lax. */
export const COOKIE = "sesi";
export const SESI_HARI = 5;

export type Sesi = { uid: string; email: string; nama: string; peran: Peran; jabatan: string | null };

/**
 * Verifikasi cookie sesi di server (cek pencabutan).
 * Null = belum login, sesi dicabut, atau akun tanpa peran.
 */
export async function sesiSekarang(): Promise<Sesi | null> {
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return null;
  try {
    const d = await adminAuth().verifySessionCookie(c, true);
    const peran = peranDariClaims(d);
    if (!peran) return null;
    const jabatan = typeof d.jabatan === "string" ? d.jabatan : null;
    return { uid: d.uid, email: d.email ?? "", nama: (d.name ?? "").trim(), peran, jabatan };
  } catch {
    return null;
  }
}

/** Untuk halaman: redirect ke /login bila tidak sah. */
export async function wajibSesi(): Promise<Sesi> {
  const s = await sesiSekarang();
  if (!s) redirect("/login");
  return s;
}

/** Untuk API: balas 401/403 bila tidak sah. */
export async function sesiApi(): Promise<Sesi | Response> {
  const s = await sesiSekarang();
  if (!s) return Response.json({ pesan: "Belum login" }, { status: 401 });
  return s;
}
