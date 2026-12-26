import * as XLSX from "xlsx";
import { KOLOM, type Anggota, type Kolom } from "./schema";
import { tampilHp } from "./hp";

/**
 * lib/ekspor.ts - rangkai buku kerja XLSX dari data sheet tahun.
 * Satu tahun = satu sheet dalam file; setiap baris = satu anggota.
 */

function nilaiSiap(k: Kolom, a: Anggota): string {
  if (k === "Nomor HP") return tampilHp(a[k]) || a[k];
  return a[k];
}

/** Buat buffer XLSX dari peta tahun → daftar anggota. */
export function buatXlsx(semuaTahun: Map<string, Anggota[]>): Buffer {
  const wb = XLSX.utils.book_new();
  for (const [tahun, list] of semuaTahun) {
    const baris = [
      KOLOM.filter((k) => k !== "ID"),
      ...list.map((a) => KOLOM.filter((k) => k !== "ID").map((k) => nilaiSiap(k, a))),
    ];
    const ws = XLSX.utils.aoa_to_sheet(baris);
    // Kolom menyesuaikan isi, header tebal.
    ws["!cols"] = KOLOM.filter((k) => k !== "ID").map(() => ({ wch: 22 }));
    XLSX.utils.book_append_sheet(wb, ws, tahun.slice(0, 31));
  }
  // Tanpa baris yang hilang; XLSX.writeBuffer mengembalikan Buffer.
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

/** Nama file aman untuk Content-Disposition. */
export function namaFileXlsx(stem: string): string {
  return `data-${stem}.xlsx`;
}
