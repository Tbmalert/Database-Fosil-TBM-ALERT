import { sesiApi } from "@/lib/auth";
import { bacaTahun, SheetError } from "@/lib/sheets";
import { saringUrut, URUTAN, type Urutan } from "@/lib/data";
import { tahunSchema } from "@/lib/schema";

/** GET /api/data/[tahun]?q=&urut= → daftar anggota satu tahun (semua peran). */
export async function GET(req: Request, { params }: { params: Promise<{ tahun: string }> }) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  const { tahun } = await params;
  const p = tahunSchema.safeParse(tahun);
  if (!p.success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });
  const url = new URL(req.url);
  const q = url.searchParams.get("q") ?? "";
  const urutParam = url.searchParams.get("urut") ?? "nama";
  const urut = (URUTAN as readonly string[]).includes(urutParam) ? (urutParam as Urutan) : "nama";
  try {
    const list = await bacaTahun(tahun);
    return Response.json(saringUrut(list, q, urut));
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
