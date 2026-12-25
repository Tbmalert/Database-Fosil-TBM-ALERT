/**
 * Uji tulis: tambah, edit, hapus 1 baris fiktif di sheet 2022 tiruan.
 */
import { tambahAnggota, editAnggota, hapusAnggota, cariByid, bacaTahun } from "../lib/sheets";
import type { AnggotaInput } from "../lib/schema";

async function main() {
  const input: AnggotaInput = {
    "Nama Lengkap": "Uji Tulis Tes",
    "Nama Panggilan": "Uji",
    "Jenis Kelamin": "Laki Laki",
    "Divisi/Jabatan Terakhir": "Tes",
    "Tempat Lahir": "Yogyakarta",
    "Tanggal Lahir": "01-01-2000",
    "Nomor ALERT": "2022/000/99",
    "Nomor HP": "081234567890",
    "Email": "uji@contoh.id",
    "ID Line": "uji",
    "Instagram": "@uji",
    "Alamat Asal": "Jl. Uji No. 1",
    "Alamat Saat Ini": "Yogyakarta",
    "Homebase coas saat ini": "-",
    "Kesibukan Saat ini": "Tes",
  };
  const a = await tambahAnggota("2022", input);
  console.log("Tambah OK:", a.ID, a["Nama Lengkap"]);

  const versiLama = JSON.stringify(await cariByid("2022", a.ID).then((r) => r!.anggota));
  const b = await editAnggota("2022", a.ID, { ...input, "Nama Lengkap": "Uji Tulis Tes Edit" }, versiLama);
  console.log("Edit OK:", b["Nama Lengkap"]);

  const bentrok = editAnggota("2022", a.ID, { ...input, "Nama Lengkap": "Bentrok" }, versiLama).catch(
    (e) => "ditolak: " + e.message
  );
  console.log("Bentrok:", await bentrok);

  await hapusAnggota("2022", a.ID, "uji");
  console.log("Hapus OK");

  const sisa = await bacaTahun("2022");
  const masihAda = sisa.some((x) => x.ID === a.ID);
  console.log("Sisa 2022:", sisa.length, "baris, data uji masih ada?", masihAda);
  if (masihAda) process.exit(1);
}

main().catch((e) => {
  console.error("GAGAL:", e.message);
  process.exit(1);
});
