import { KOLOM, type Anggota } from "./schema";

/**
 * lib/teks-fosil.ts - format data fosil jadi teks rapi untuk dibagikan
 * (share/copy). Blok per baris, tidak melebar, enak dibaca saat di-paste.
 */

export function teksFosil(a: Anggota, url: string): string {
  const baris = KOLOM.filter((k) => a[k].trim())
    .map((k) => `${k}: ${a[k]}`)
    .join("\n");
  return `🦴 Data Fosil TBM ALERT\n\n${baris}\n\nBuka: ${url}`;
}

/** Teks untuk satu baris tabel (ringkas: nama, panggilan, divisi, HP). */
export function teksFosilRingkas(a: Anggota, url: string): string {
  const ket = [a["Nama Panggilan"], a["Divisi/Jabatan Terakhir"]].filter(Boolean).join(" · ");
  return `🦴 ${a["Nama Lengkap"]}${ket ? `\n${ket}` : ""}${a["Nomor HP"] ? `\nHP: ${a["Nomor HP"]}` : ""}\n\nBuka: ${url}`;
}
