import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { hapusAnggota, catatLog, SheetError } from "@/lib/sheets";
import { tahunSchema, idSchema } from "@/lib/schema";

/** POST /api/data/[tahun]/bulk → hapus banyak anggota sekaligus (admin ke atas). */
export async function POST(req: Request, { params }: { params: Promise<{ tahun: string }> }) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Kamu tidak punya akses untuk menghapus data." }, { status: 403 });
  const { tahun } = await params;
  if (!tahunSchema.safeParse(tahun).success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });

  const body = await req.json().catch(() => null);
  const ids: unknown = body?.ids;
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every((x) => typeof x === "string")) {
    return Response.json({ pesan: "ids wajib berupa daftar ID" }, { status: 400 });
  }

  const berhasil: string[] = [];
  const gagal: { id: string; pesan: string }[] = [];
  try {
    for (const id of ids as string[]) {
      if (!idSchema.safeParse(id).success) {
        gagal.push({ id, pesan: "ID tidak valid" });
        continue;
      }
      try {
        await hapusAnggota(tahun, id, s.nama || s.email);
        await catatLog(s.nama || s.email, "hapus", "data", tahun, id);
        berhasil.push(id);
      } catch (e) {
        gagal.push({ id, pesan: e instanceof Error ? e.message : "Gagal" });
      }
    }
    return Response.json({ berhasil: berhasil.length, gagal });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Gagal menghapus" }, { status });
  }
}
