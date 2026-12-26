import type { Anggota } from "./schema";

/**
 * lib/urutan.ts - penyaring & pengurutan murni (tanpa Google Sheets).
 * Aman di-import komponen client; lib/data.ts (server-only) tidak lagi.
 */

export const URUTAN = ["nama", "nama-turun", "id"] as const;
export type Urutan = (typeof URUTAN)[number];

/** Cari nama (tanpa beda huruf besar/kecil) lalu urutkan. */
export function saringUrut(list: Anggota[], q: string, urut: Urutan): Anggota[] {
  const kata = q.trim().toLowerCase();
  const hasil = kata
    ? list.filter(
        (a) =>
          a["Nama Lengkap"].toLowerCase().includes(kata) ||
          a["Nama Panggilan"].toLowerCase().includes(kata)
      )
    : [...list];
  const banding = (a: Anggota, b: Anggota) =>
    a["Nama Lengkap"].localeCompare(b["Nama Lengkap"], "id");
  if (urut === "nama-turun") hasil.sort((a, b) => banding(b, a));
  else if (urut === "id") hasil.sort((a, b) => a.ID.localeCompare(b.ID));
  else hasil.sort(banding);
  return hasil;
}
