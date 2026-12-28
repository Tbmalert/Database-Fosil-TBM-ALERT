import { daftarTahun, bacaBanyakTahun } from "./sheets";
import { daftarTahunTersembunyi } from "./pengaturan-tahun";
import type { Anggota } from "./schema";

export type Ringkasan = { tahun: string; jumlah: number };

/** Jumlah data per tahun (satu batchGet untuk semua sheet). Hanya tahun tampil. */
export async function ringkasanTahun(): Promise<Ringkasan[]> {
  const [tahun, tersembunyi] = await Promise.all([daftarTahun(), daftarTahunTersembunyi()]);
  const tampil = tahun.filter((t) => !tersembunyi.has(t));
  const data = await bacaBanyakTahun(tampil);
  return tampil.map((t) => ({ tahun: t, jumlah: data.get(t)?.length ?? 0 }));
}

export type Ultah = { tahun: string; ID: string; nama: string; tanggal: string; hari: number };

/** Ringkasan per tahun untuk dashboard. */
export async function dataDashboard(): Promise<{ ringkasan: Ringkasan[]; ultah: Ultah[] }> {
  const ringkasan = await ringkasanTahun();
  return { ringkasan, ultah: [] };
}

// saringUrut & URUTAN pindah ke lib/urutan.ts (murni, aman untuk client).
export { saringUrut, URUTAN, type Urutan } from "./urutan";

