import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { editAnggota, hapusAnggota, catatLog, SheetError } from "@/lib/sheets";
import { tahunSchema, idSchema, anggotaInputSchema } from "@/lib/schema";

async function cek(tahun: string, id: string) {
  if (!tahunSchema.safeParse(tahun).success || !idSchema.safeParse(id).success) {
    return Response.json({ pesan: "Tahun atau ID tidak valid" }, { status: 400 });
  }
  return null;
}

/** PATCH: edit anggota (admin ke atas). versiLama = JSON isi lama untuk deteksi bentrok. */
export async function PATCH(req: Request, { params }: { params: Promise<{ tahun: string; id: string }> }) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Kamu tidak punya akses untuk mengubah data." }, { status: 403 });
  const { tahun, id } = await params;
  const salah = await cek(tahun, id);
  if (salah) return salah;

  const body = await req.json().catch(() => null);
  const p = anggotaInputSchema.safeParse(body?.data);
  if (!p.success) {
    return Response.json({ pesan: "Periksa kembali isian.", galat: p.error.flatten().fieldErrors }, { status: 400 });
  }
  try {
    const versiLama = typeof body?.versiLama === "string" ? body.versiLama : undefined;
    const hasil = await editAnggota(tahun, id, p.data, versiLama);
    await catatLog(s.nama || s.email, "edit", "data", tahun, id, hasil["Nama Lengkap"]);
    return Response.json(hasil);
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Gagal menyimpan" }, { status });
  }
}

/** DELETE: hapus anggota (admin ke atas). */
export async function DELETE(_req: Request, { params }: { params: Promise<{ tahun: string; id: string }> }) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Kamu tidak punya akses untuk menghapus data." }, { status: 403 });
  const { tahun, id } = await params;
  const salah = await cek(tahun, id);
  if (salah) return salah;
  try {
    await hapusAnggota(tahun, id, s.email);
    return Response.json({ ok: true });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Gagal menghapus" }, { status });
  }
}
