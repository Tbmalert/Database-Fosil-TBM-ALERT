import { sesiApi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { pulihkanTerhapus, SheetError } from "@/lib/sheets";

/** POST /api/terhapus: pulihkan satu baris terhapus (admin ke atas). */
export async function POST(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehTulis(s.peran)) return Response.json({ pesan: "Hanya admin." }, { status: 403 });

  const body = await req.json().catch(() => null);
  const nomorBaris = Number(body?.nomorBaris);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!Number.isInteger(nomorBaris) || !id) {
    return Response.json({ pesan: "Data pemulihan tidak valid" }, { status: 400 });
  }
  try {
    return Response.json(await pulihkanTerhapus(nomorBaris, id, s.email));
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Gagal memulihkan" }, { status });
  }
}
