import { daftarTahun, bacaBanyakTahun } from "./sheets";
import type { Anggota } from "./schema";
import { uraiTanggal } from "./tanggal";

export type Ringkasan = { tahun: string; jumlah: number };

/** Jumlah data per tahun (satu batchGet untuk semua sheet). */
export async function ringkasanTahun(): Promise<Ringkasan[]> {
  const tahun = await daftarTahun();
  const data = await bacaBanyakTahun(tahun);
  return tahun.map((t) => ({ tahun: t, jumlah: data.get(t)?.length ?? 0 }));
}

export type Ultah = { tahun: string; ID: string; nama: string; tanggal: string; hari: number };

/**
 * Ringkasan + daftar ulang tahun pada bulan tertentu (1-12).
 * Ulang tahun hanya dari 3 angkatan terakhir (tahun sheet terbesar,
 * dua di bawahnya, dan tahun berjalan bila lebih besar dari semuanya).
 */
export async function dataDashboard(bulan: number): Promise<{ ringkasan: Ringkasan[]; ultah: Ultah[] }> {
  const tahun = await daftarTahun();
  const semua = await bacaBanyakTahun(tahun);
  const ringkasan = tahun.map((t) => ({ tahun: t, jumlah: semua.get(t)?.length ?? 0 }));
  const tahunTerbesar = tahun.length ? Math.max(...tahun.map(Number)) : 0;
  const batas = tahunTerbesar - 2;
  const ultah: Ultah[] = [];
  for (const t of tahun) {
    if (Number(t) < batas) continue;
    for (const a of semua.get(t) ?? []) {
      if (!a.ID) continue;
      const u = uraiTanggal(a["Tanggal Lahir"]);
      if (u && u.bulan === bulan) {
        ultah.push({ tahun: t, ID: a.ID, nama: a["Nama Lengkap"], tanggal: a["Tanggal Lahir"], hari: u.hari });
      }
    }
  }
  ultah.sort((x, y) => x.hari - y.hari);
  return { ringkasan, ultah };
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
