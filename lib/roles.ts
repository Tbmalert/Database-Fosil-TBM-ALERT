import { z } from "zod";

/**
 * Login pakai username atau nomor HP. Firebase butuh email,
 * jadi username dipetakan ke email internal `<username>@alert.local`.
 */
export const DOMAIN = "alert.local";

export const PERAN = ["superadmin", "admin", "viewer"] as const;
export type Peran = (typeof PERAN)[number];

export const JABATAN = ["bos", "wabos", "koor", "anggota"] as const;
export type Jabatan = (typeof JABATAN)[number];

export const jabatanSchema = z.enum(JABATAN);

export const LABEL_JABATAN: Record<Jabatan, string> = {
  bos: "Bos",
  wabos: "Wabos",
  koor: "Koor",
  anggota: "Anggota",
};

/** Nama tampil: nama depan; Bos dapat prefix "Bos ". */
export function namaTampil(nama: string, jabatan: string | null | undefined): string {
  const depan = (nama || "").trim().split(/\s+/)[0] || "?";
  return jabatan === "bos" ? `Bos ${depan}` : depan;
}

export const peranSchema = z.enum(PERAN);

/** Username: huruf kecil, angka, titik, garis bawah, minus. */
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9._-]{3,32}$/, "Username 3-32 karakter: huruf kecil, angka, titik, garis bawah");

export const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter");

/** Nomor HP 0812... / 62812... → username hp-<angka>. */
export function normalisasiLogin(input: string): string {
  const v = input.trim().toLowerCase();
  if (/^\+?\d{8,15}$/.test(v)) {
    const angka = v.replace(/^\+?62/, "0").replace(/\D/g, "");
    return `hp-${angka}`;
  }
  return v;
}

/** Email internal `...@alert.local` dipakai apa adanya, bukan di-suffix lagi. */
export function usernameKeEmail(username: string): string {
  return username.endsWith(`@${DOMAIN}`) ? username : `${username}@${DOMAIN}`;
}

/**
 * Nomor alert "2025//XXVII/02" (atau "2025/XXVII/02") → username
 * "alert-2025-xxvii-02" (Firebase menyimpan email dalam huruf kecil).
 * Format tak valid → null.
 */
export function nomorAlertKeUsername(input: string): string | null {
  const bersih = input.replace(/\s+/g, "").replace(/\/{2,}/g, "/");
  if (!/^\d{4}\/[IVX]+\/\d{1,3}$/i.test(bersih)) return null;
  return "alert-" + bersih.toLowerCase().replace(/\//g, "-");
}

/** Ambil peran dari custom claim. Tidak ada peran = ditolak. */
export function peranDariClaims(claims: Record<string, unknown> | undefined): Peran | null {
  const p = claims?.peran;
  const parsed = peranSchema.safeParse(p);
  return parsed.success ? parsed.data : null;
}

/** Batas akses: admin ke atas boleh menulis. */
export function bolehTulis(peran: Peran | null): boolean {
  return peran === "admin" || peran === "superadmin";
}

export function bolehKelolaAkun(peran: Peran | null): boolean {
  return peran === "superadmin";
}

/** Admin ke atas boleh mengelola akun (melihat & membuat). */
export function bolehKelolaAkunTulis(peran: Peran | null): boolean {
  return peran === "admin" || peran === "superadmin";
}
