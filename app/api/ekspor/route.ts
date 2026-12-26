import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, SheetError } from "@/lib/sheets";
import { tahunSchema } from "@/lib/schema";
import { buatXlsx, namaFileXlsx } from "@/lib/ekspor";

/** GET /api/ekspor?tahun=2022 → XLSX satu tahun (admin ke atas). */
export async function GET(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Ekspor hanya untuk admin." }, { status: 403 });

  const url = new URL(req.url);
  const tahun = url.searchParams.get("tahun") ?? "";
  if (!tahunSchema.safeParse(tahun).success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });

  try {
    const list = await bacaTahun(tahun);
    const buf = buatXlsx(new Map([[tahun, list]]));
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${namaFileXlsx(tahun)}"`,
      },
    });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
