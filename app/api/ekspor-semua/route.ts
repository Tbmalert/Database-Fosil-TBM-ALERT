import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { daftarTahunTampil, bacaBanyakTahun, SheetError } from "@/lib/sheets";
import { buatXlsx, namaFileXlsx } from "@/lib/ekspor";

/** GET /api/ekspor-semua → XLSX berisi semua sheet tahun (admin ke atas). */
export async function GET() {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Ekspor hanya untuk admin." }, { status: 403 });

  try {
    const tahun = await daftarTahunTampil();
    if (tahun.length === 0) return Response.json({ pesan: "Belum ada sheet tahun." }, { status: 404 });
    const semua = await bacaBanyakTahun(tahun);
    const buf = buatXlsx(semua);
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${namaFileXlsx("semua-tahun")}"`,
      },
    });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
