import { daftarTahun, bacaBanyakTahun } from "./sheets";
import type { Anggota } from "./schema";

export type Ringkasan = { tahun: string; jumlah: number };

/** Jumlah data per tahun (satu batchGet untuk semua sheet). */
export async function ringkasanTahun(): Promise<Ringkasan[]> {
  const tahun = await daftarTahun();
  const data = await bacaBanyakTahun(tahun);
  return tahun.map((t) => ({ tahun: t, jumlah: data.get(t)?.length ?? 0 }));
}

export type Ultah = { tahun: string; ID: string; nama: string; tanggal: string; hari: number };

/** Ringkasan per tahun untuk dashboard. */
export async function dataDashboard(): Promise<{ ringkasan: Ringkasan[]; ultah: Ultah[] }> {
  const ringkasan = await ringkasanTahun();
  return { ringkasan, ultah: [] };
}

// saringUrut & URUTAN pindah ke lib/urutan.ts (murni, aman untuk client).
export { saringUrut, URUTAN, type Urutan } from "./urutan";

