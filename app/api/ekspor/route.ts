import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, SheetError } from "@/lib/sheets";
import { tahunSchema } from "@/lib/schema";
import { saringUrut } from "@/lib/urutan";
import { buatXlsx, namaFileXlsx } from "@/lib/ekspor";

/** GET /api/ekspor?tahun=2022&q=&jk=&divisi= → XLSX satu tahun terfilter. */
export async function GET(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Ekspor hanya untuk admin." }, { status: 403 });

  const url = new URL(req.url);
  const tahun = url.searchParams.get("tahun") ?? "";
  if (!tahunSchema.safeParse(tahun).success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });
  const q = url.searchParams.get("q") ?? "";
  const jk = url.searchParams.get("jk") ?? "";
  const divisi = url.searchParams.get("divisi") ?? "";

  try {
    let list = await bacaTahun(tahun);
    list = list.filter(
      (a) =>
        (!jk || a["Jenis Kelamin"] === jk) &&
        (!divisi || a["Divisi/Jabatan Terakhir"] === divisi)
    );
    list = saringUrut(list, q, "nama");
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
