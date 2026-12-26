import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { tambahAnggota, bacaTahun, catatLog, SheetError } from "@/lib/sheets";
import { saringUrut, URUTAN, type Urutan } from "@/lib/urutan";
import { tahunSchema, anggotaInputSchema } from "@/lib/schema";

/** GET: daftar anggota satu tahun (semua peran). */
export async function GET(req: Request, { params }: { params: Promise<{ tahun: string }> }) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  const { tahun } = await params;
  if (!tahunSchema.safeParse(tahun).success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });
  const url = new URL(req.url);
  const q = url.searchParams.get("q") ?? "";
  const urutParam = url.searchParams.get("urut") ?? "nama";
  const urut = (URUTAN as readonly string[]).includes(urutParam) ? (urutParam as Urutan) : "nama";
  try {
    return Response.json(saringUrut(await bacaTahun(tahun), q, urut));
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}

/** POST: tambah anggota (admin ke atas). */
export async function POST(req: Request, { params }: { params: Promise<{ tahun: string }> }) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Kamu tidak punya akses untuk menambah data." }, { status: 403 });
  const { tahun } = await params;
  if (!tahunSchema.safeParse(tahun).success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });
  const body = await req.json().catch(() => null);
  const p = anggotaInputSchema.safeParse(body?.data);
  if (!p.success) {
    return Response.json({ pesan: "Periksa kembali isian.", galat: p.error.flatten().fieldErrors }, { status: 400 });
  }
  try {
    const hasil = await tambahAnggota(tahun, p.data);
    await catatLog(s.nama || s.email, "tambah", "data", tahun, hasil.ID, hasil["Nama Lengkap"]);
    return Response.json(hasil, { status: 201 });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Gagal menyimpan" }, { status });
  }
}
