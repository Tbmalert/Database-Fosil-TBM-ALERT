import { daftarTahun, bacaBanyakTahun } from "./sheets";
import type { Anggota } from "./schema";

export type Ringkasan = { tahun: string; jumlah: number };

/** Jumlah data per tahun (satu batchGet untuk semua sheet). */
export async function ringkasanTahun(): Promise<Ringkasan[]> {
  const tahun = await daftarTahun();
  const data = await bacaBanyakTahun(tahun);
  return tahun.map((t) => ({ tahun: t, jumlah: data.get(t)?.length ?? 0 }));
}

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
