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

// saringUrut & URUTAN pindah ke lib/urutan.ts (murni, aman untuk client).
export { saringUrut, URUTAN, type Urutan } from "./urutan";

