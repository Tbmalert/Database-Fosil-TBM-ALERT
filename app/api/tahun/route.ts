import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { ringkasanTahun } from "@/lib/data";
import { buatSheetTahun, SheetError } from "@/lib/sheets";
import { tahunSchema } from "@/lib/schema";

/** GET /api/tahun → jumlah data per tahun (semua peran). */
export async function GET() {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  try {
    return Response.json(await ringkasanTahun());
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}

/** POST /api/tahun → buat sheet tahun baru (admin ke atas). */
export async function POST(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran))
    return Response.json({ pesan: "Kamu tidak punya akses untuk membuat tahun." }, { status: 403 });

  const body = await req.json().catch(() => null);
  const p = tahunSchema.safeParse(body?.tahun);
  if (!p.success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });

  try {
    await buatSheetTahun(p.data, s.email);
    return Response.json({ ok: true, pesan: `Sheet tahun ${p.data} dibuat.` }, { status: 201 });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Gagal membuat tahun" }, { status });
  }
}
