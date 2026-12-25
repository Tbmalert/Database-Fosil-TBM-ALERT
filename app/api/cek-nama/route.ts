import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { daftarTahun, bacaBanyakTahun, SheetError } from "@/lib/sheets";

/** GET /api/cek-nama?q= → nama yang sama (tanpa beda huruf) di semua tahun. Admin ke atas. */
export async function GET(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Hanya admin." }, { status: 403 });

  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().toLowerCase();
  if (q.length < 3) return Response.json({ hasil: [] });

  try {
    const tahun = await daftarTahun();
    const semua = await bacaBanyakTahun(tahun);
    const hasil: { tahun: string; ID: string; nama: string }[] = [];
    for (const t of tahun) {
      for (const a of semua.get(t) ?? []) {
        if (a.ID && a["Nama Lengkap"].toLowerCase() === q) {
          hasil.push({ tahun: t, ID: a.ID, nama: a["Nama Lengkap"] });
        }
      }
    }
    return Response.json({ hasil });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
