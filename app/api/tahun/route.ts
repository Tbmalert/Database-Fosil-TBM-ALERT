import { sesiApi } from "@/lib/auth";
import { ringkasanTahun } from "@/lib/data";
import { SheetError } from "@/lib/sheets";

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
