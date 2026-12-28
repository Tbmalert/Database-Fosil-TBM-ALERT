import { sesiApi } from "@/lib/auth";
import { daftarTahunTampil, bacaBanyakTahun, SheetError } from "@/lib/sheets";

export type Duplikat = { jenis: "nama" | "nomor"; nilai: string; lokasi: string[] };

/** GET /api/duplikat → daftar nama / nomor alert yang muncul lebih dari sekali. */
export async function GET() {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  try {
    const tahun = await daftarTahunTampil();
    const semua = await bacaBanyakTahun(tahun);
    const perNama = new Map<string, string[]>();
    const perNomor = new Map<string, string[]>();
    for (const t of tahun) {
      for (const a of semua.get(t) ?? []) {
        const nama = a["Nama Lengkap"].trim().toLowerCase();
        const nomor = a["Nomor ALERT"].trim();
        if (nama) perNama.set(nama, [...(perNama.get(nama) ?? []), `${t}/${a.ID}`]);
        if (nomor) perNomor.set(nomor, [...(perNomor.get(nomor) ?? []), `${t}/${a.ID}`]);
      }
    }
    const hasil: Duplikat[] = [];
    for (const [nilai, lokasi] of perNama) {
      if (lokasi.length > 1) hasil.push({ jenis: "nama", nilai, lokasi });
    }
    for (const [nilai, lokasi] of perNomor) {
      if (lokasi.length > 1) hasil.push({ jenis: "nomor", nilai, lokasi });
    }
    return Response.json({ jumlah: hasil.length, hasil });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
