import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { hapusSheetTahun, gantiNamaTahun, SheetError } from "@/lib/sheets";
import { simpanPengaturanTahun, pastikanSheetPengaturan } from "@/lib/pengaturan-tahun";
import { tahunSchema } from "@/lib/schema";

/**
 * PATCH /api/tahun/[tahun] → pengaturan sheet tahun (admin ke atas).
 * Body: { nama?: string (rename sheet), tersembunyi?: boolean }.
 */
export async function PATCH(req: Request, { params }: { params: Promise<{ tahun: string }> }) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran))
    return Response.json({ pesan: "Kamu tidak punya akses untuk mengubah pengaturan tahun." }, { status: 403 });

  const { tahun } = await params;
  const p = tahunSchema.safeParse(tahun);
  if (!p.success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });

  const body = await req.json().catch(() => null);
  const nama = typeof body?.nama === "string" ? body.nama.trim() : "";
  const tersembunyi = body?.tersembunyi;

  try {
    let kunci = p.data;
    if (nama && nama !== p.data) {
      await gantiNamaTahun(p.data, nama, s.email);
      kunci = nama;
    }
    if (typeof tersembunyi === "boolean") {
      await pastikanSheetPengaturan();
      await simpanPengaturanTahun(kunci, "tersembunyi", tersembunyi ? "1" : "0");
    }
    return Response.json({ ok: true, pesan: "Pengaturan tahun disimpan." });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Gagal menyimpan pengaturan" }, { status });
  }
}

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
