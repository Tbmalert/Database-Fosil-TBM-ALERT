import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { daftarTahunTampil, bacaBanyakTahun, SheetError } from "@/lib/sheets";

/** GET /api/cek-nama?q= → nama yang sama (tanpa beda huruf) di semua tahun. Admin ke atas. */
export async function GET(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Hanya admin." }, { status: 403 });

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const nomor = (url.searchParams.get("nomor") ?? "").trim();
  if (q.length < 3 && !nomor) return Response.json({ hasil: [], nomorAlert: [] });

  try {
    const tahun = await daftarTahunTampil();
    const semua = await bacaBanyakTahun(tahun);
    const hasil: { tahun: string; ID: string; nama: string }[] = [];
    const nomorAlert: { tahun: string; ID: string; nama: string; nomor: string }[] = [];
    for (const t of tahun) {
      for (const a of semua.get(t) ?? []) {
        if (q.length >= 3 && a.ID && a["Nama Lengkap"].toLowerCase() === q) {
          hasil.push({ tahun: t, ID: a.ID, nama: a["Nama Lengkap"] });
        }
        if (nomor && a["Nomor ALERT"] && a["Nomor ALERT"].trim() === nomor) {
          nomorAlert.push({ tahun: t, ID: a.ID, nama: a["Nama Lengkap"], nomor: a["Nomor ALERT"] });
        }
      }
    }
    return Response.json({ hasil, nomorAlert });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
