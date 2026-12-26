import { sesiApi } from "@/lib/auth";
import { bolehKelolaAkun } from "@/lib/roles";
import { initSpreadsheet, infoEnv, SheetError, daftarTahun } from "@/lib/sheets";

/** GET /api/setting → info env (super admin). */
export async function GET() {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehKelolaAkun(s.peran)) return Response.json({ pesan: "Hanya super admin." }, { status: 403 });
  let tahun: string[] = [];
  try {
    tahun = await daftarTahun();
  } catch {
    tahun = [];
  }
  return Response.json({ env: infoEnv(), tahun });
}

/** POST /api/setting → jalankan init data (buat/perbaiki sheet bantu). */
export async function POST() {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehKelolaAkun(s.peran)) return Response.json({ pesan: "Hanya super admin." }, { status: 403 });
  try {
    const hasil = await initSpreadsheet();
    return Response.json({ ok: true, hasil });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Init gagal" }, { status });
  }
}
