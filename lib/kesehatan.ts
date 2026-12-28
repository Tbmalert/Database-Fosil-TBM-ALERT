import { daftarTahun, bacaBanyakTahun, daftarLog, daftarTerhapus, SheetError } from "./sheets";
import { daftarTahunTersembunyi } from "./pengaturan-tahun";
import { readFileSync } from "node:fs";

/**
 * lib/kesehatan.ts - data kesehatan untuk dashboard:
 * Google Sheets hidup, jumlah sheet/baris, log, dan runtime proses.
 */

/** Versi Next.js dari package.json (sekali baca per proses). */
let versiNextCache: string | null = null;
export function versiNext(): string {
  if (versiNextCache) return versiNextCache;
  try {
    const pkg = JSON.parse(readFileSync("node_modules/next/package.json", "utf8")) as { version?: string };
    versiNextCache = pkg.version || "?";
  } catch {
    versiNextCache = "?";
  }
  return versiNextCache;
}

export type Kesehatan = {
  sheets: string;
  jumlahTahun: number;
  sheetRusak: number;
  terhapus: number;
  log: number;
  pesan: string;
  uptime: string;
  node: string;
  duplikat: { jenis: "nama" | "nomor"; nilai: string; lokasi: string[] }[];
  logTerbaru: { waktu: string; oleh: string; aksi: string; keterangan: string }[];
};

function formatUptime(detik: number): string {
  const hari = Math.floor(detik / 86400);
  const jam = Math.floor((detik % 86400) / 3600);
  const menit = Math.floor((detik % 3600) / 60);
  if (hari > 0) return `${hari}h ${jam}j`;
  if (jam > 0) return `${jam}j ${menit}m`;
  return `${menit}m`;
}

export async function kesehatanDashboard(): Promise<Kesehatan> {
  const out: Kesehatan = {
    sheets: "terputus",
    jumlahTahun: 0,
    sheetRusak: 0,
    terhapus: 0,
    log: 0,
    pesan: "",
    uptime: formatUptime(process.uptime()),
    node: process.version.replace("v", ""),
    duplikat: [],
    logTerbaru: [],
  };
  try {
    const [tahun, tersembunyi] = await Promise.all([daftarTahun(), daftarTahunTersembunyi()]);
    const tampil = tahun.filter((t) => !tersembunyi.has(t));
    out.sheets = "terhubung";
    out.jumlahTahun = tampil.length;
    // Deteksi duplikat nama & nomor alert.
    const semua = await bacaBanyakTahun(tampil);
    const perNama = new Map<string, string[]>();
    const perNomor = new Map<string, string[]>();
    for (const t of tampil) {
      for (const a of semua.get(t) ?? []) {
        const nama = a["Nama Lengkap"].trim().toLowerCase();
        const nomor = a["Nomor ALERT"].trim();
        if (nama) perNama.set(nama, [...(perNama.get(nama) ?? []), `${t}/${a.ID}`]);
        if (nomor) perNomor.set(nomor, [...(perNomor.get(nomor) ?? []), `${t}/${a.ID}`]);
      }
    }
    for (const [nilai, lokasi] of perNama) {
      if (lokasi.length > 1) out.duplikat.push({ jenis: "nama", nilai, lokasi });
    }
    for (const [nilai, lokasi] of perNomor) {
      if (lokasi.length > 1) out.duplikat.push({ jenis: "nomor", nilai, lokasi });
    }
  } catch (e) {
    out.pesan = e instanceof SheetError ? e.message : "Google Sheets tidak bisa dihubungi";
  }
  try {
    const [terhapus, log] = await Promise.all([daftarTerhapus(), daftarLog()]);
    out.terhapus = terhapus.length;
    out.log = log.length;
    out.logTerbaru = log.slice(0, 5).map((l) => ({
      waktu: l.waktu,
      oleh: l.oleh,
      aksi: l.aksi,
      keterangan: l.keterangan,
    }));
  } catch {
    // sheet bantu belum dibuat: biarkan 0
  }
  return out;
}
