import { cookies } from "next/headers";
import { sesiApi } from "@/lib/auth";
import { catatLog } from "@/lib/sheets";
import { COOKIE } from "@/lib/auth";

/** POST /api/keluar → catat logout lalu hapus cookie sesi. */
export async function POST() {
  const s = await sesiApi();
  if (!(s instanceof Response)) {
    await catatLog(s.nama || s.email, "logout", "akses");
  }
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
