import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, SheetError } from "@/lib/sheets";
import { tahunSchema, KOLOM } from "@/lib/schema";

/** GET /api/ekspor?tahun=2022 → CSV satu tahun (admin ke atas). */
export async function GET(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Ekspor hanya untuk admin." }, { status: 403 });

  const url = new URL(req.url);
  const tahun = url.searchParams.get("tahun") ?? "";
  if (!tahunSchema.safeParse(tahun).success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });

  try {
    const list = await bacaTahun(tahun);
    const sel = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const baris = [
      KOLOM.map(sel).join(","),
      ...list.map((a) => KOLOM.map((k) => sel(a[k])).join(",")),
    ];
    // BOM supaya Excel membaca UTF-8 dengan benar.
    return new Response("\uFEFF" + baris.join("\r\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="data-${tahun}.csv"`,
      },
    });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
