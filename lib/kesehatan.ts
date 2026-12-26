import { daftarTahun, daftarLog, daftarTerhapus, SheetError } from "./sheets";

/**
 * lib/kesehatan.ts - data kesehatan untuk dashboard:
 * Google Sheets hidup, jumlah sheet/baris, log, dan runtime proses.
 */

export type Kesehatan = {
  sheets: string;
  jumlahTahun: number;
  sheetRusak: number;
  terhapus: number;
  log: number;
  pesan: string;
  uptime: string;
  node: string;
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
  };
  try {
    const tahun = await daftarTahun();
    out.sheets = "terhubung";
    out.jumlahTahun = tahun.length;
  } catch (e) {
    out.pesan = e instanceof SheetError ? e.message : "Google Sheets tidak bisa dihubungi";
  }
  try {
    const [terhapus, log] = await Promise.all([daftarTerhapus(), daftarLog()]);
    out.terhapus = terhapus.length;
    out.log = log.length;
  } catch {
    // sheet bantu belum dibuat: biarkan 0
  }
  return out;
}
