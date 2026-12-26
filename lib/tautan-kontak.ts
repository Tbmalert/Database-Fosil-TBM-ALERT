import { tautanWa } from "./hp";

/**
 * lib/tautan-kontak.ts - ubah nilai kontak (HP, Instagram, LINE)
 * menjadi tautan aktif. Murni, aman di-import komponen client.
 */

export { tautanWa } from "./hp";

/** Instagram: "username" / "@username" / URL penuh → tautan. */
export function tautanIg(nilai: string | undefined | null): string | null {
  const v = String(nilai ?? "").trim();
  if (!v || v === "—") return null;
  if (/^https?:\/\//i.test(v)) return v;
  return `https://instagram.com/${v.replace(/^@/, "")}`;
}

/** LINE: "id-user" → tautan profil LINE. */
export function tautanLine(nilai: string | undefined | null): string | null {
  const v = String(nilai ?? "").trim();
  if (!v || v === "—") return null;
  if (/^https?:\/\//i.test(v)) return v;
  return `https://line.me/R/ti/p/~${encodeURIComponent(v)}`;
}

/** Nomor HP → tautan WhatsApp (wa.me). */
export function tautanKontak(kolom: string, nilai: string): string | null {
  if (kolom === "Nomor HP") return tautanWa(nilai);
  if (kolom === "Instagram") return tautanIg(nilai);
  if (kolom === "ID Line") return tautanLine(nilai);
  return null;
}
