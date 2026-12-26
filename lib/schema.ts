import { z } from "zod";

/**
 * 16 kolom sesuai sheet asli + ID otomatis di kolom pertama.
 * Baris 1 spreadsheet dikunci dengan urutan ini.
 */
export const KOLOM = [
  "ID",
  "Nama Lengkap",
  "Nama Panggilan",
  "Jenis Kelamin",
  "Divisi/Jabatan Terakhir",
  "Tempat Lahir",
  "Tanggal Lahir",
  "Nomor ALERT",
  "Nomor HP",
  "Email",
  "ID Line",
  "Instagram",
  "Alamat Asal",
  "Alamat Saat Ini",
  "Homebase coas saat ini",
  "Kesibukan Saat ini",
] as const;

export type Kolom = (typeof KOLOM)[number];

/** Zod: string apa pun (bisa kosong), dipangkas. */
const teks = z.string({ error: "Isian tidak valid" }).trim();
const teksOpsional = teks.optional().default("");

/** Tanggal bebas teks (sheet asli berisi "7 April 2003" dsb.), wajib ada jika diisi. */
const tanggal = teksOpsional;

export const anggotaSchema = z.object({
  "ID": teks,
  "Nama Lengkap": teks.min(1, "Nama lengkap wajib diisi"),
  "Nama Panggilan": teksOpsional,
  "Jenis Kelamin": z
    .enum(["Laki Laki", "Perempuan", ""], { message: "Jenis kelamin tidak valid" })
    .default(""),
  "Divisi/Jabatan Terakhir": teksOpsional,
  "Tempat Lahir": teksOpsional,
  "Tanggal Lahir": tanggal,
  "Nomor ALERT": teksOpsional,
  "Nomor HP": teksOpsional.refine(
    (v) => v === "" || /^[0-9+\-\s()]+$/.test(v),
    "No HP hanya boleh angka, spasi, +, -, (, )"
  ),
  "Email": teksOpsional.refine(
    (v) => v === "" || z.string().email().safeParse(v).success,
    "Format email tidak valid"
  ),
  "ID Line": teksOpsional,
  "Instagram": teksOpsional,
  "Alamat Asal": teksOpsional,
  "Alamat Saat Ini": teksOpsional,
  "Homebase coas saat ini": teksOpsional,
  "Kesibukan Saat ini": teksOpsional,
});

export type Anggota = z.infer<typeof anggotaSchema>;

/** Data yang dikirim dari form tambah/edit: tanpa ID. */
export const anggotaInputSchema = anggotaSchema.omit({ ID: true });
export type AnggotaInput = z.infer<typeof anggotaInputSchema>;

/** Tahun sheet: empat digit, 2007-2035. */
export const tahunSchema = z
  .string()
  .regex(/^\d{4}$/, "Tahun harus 4 digit")
  .refine((v) => {
    const n = Number(v);
    return n >= 2007 && n <= 2035;
  }, "Tahun di luar jangkauan");

/** ID anggota: `<tahun>-<4 char>` (contoh 2007-k3f9) atau nomor urut dari sheet asli (1, 2, ...). */
export const idSchema = z
  .string()
  .regex(/^(\d{4}-[a-z0-9]{4}|\d{1,4})$/, "Format ID tidak valid");

export function buatId(tahun: string): string {
  const ab = "abcdefghjkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 4; i++) {
    s += ab[Math.floor(Math.random() * ab.length)];
  }
  return `${tahun}-${s}`;
}

/** Susun baris array sesuai urutan KOLOM dari objek Anggota. */
export function anggotaKeBaris(a: Anggota): (string | number)[] {
  return KOLOM.map((k) => {
    const v = a[k];
    return v === undefined ? "" : v;
  });
}

/**
 * Baca baris sheet menjadi objek Anggota.
 * Tidak pernah membuang data: nilai apa adanya, hanya jenis kelamin dirapikan.
 * Validasi ketat hanya untuk data yang ditulis dari form.
 */
export function barisKeAnggota(baris: unknown[]): Anggota {
  const obj: Record<string, string> = {};
  KOLOM.forEach((k, i) => {
    const v = baris[i];
    obj[k] = v === undefined || v === null ? "" : String(v).trim();
  });
  const jk = obj["Jenis Kelamin"].toLowerCase();
  obj["Jenis Kelamin"] = jk.startsWith("l") ? "Laki Laki" : jk.startsWith("p") ? "Perempuan" : "";
  return obj as unknown as Anggota;
}
