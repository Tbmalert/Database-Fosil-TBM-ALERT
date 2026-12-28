import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { hapusSheetTahun, SheetError } from "@/lib/sheets";
import { tahunSchema } from "@/lib/schema";

/** DELETE /api/tahun/[tahun] → hapus sheet tahun (admin ke atas). */
export async function DELETE(_req: Request, { params }: { params: Promise<{ tahun: string }> }) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran))
    return Response.json({ pesan: "Kamu tidak punya akses untuk menghapus tahun." }, { status: 403 });

  const { tahun } = await params;
  const p = tahunSchema.safeParse(tahun);
  if (!p.success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });

  try {
    await hapusSheetTahun(p.data, s.email);
    return Response.json({ ok: true, pesan: `Sheet tahun ${p.data} dihapus.` });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Gagal menghapus tahun" }, { status });
  }
}
