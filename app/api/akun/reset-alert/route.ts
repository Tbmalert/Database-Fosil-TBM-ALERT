import { sesiApi } from "@/lib/auth";
import { bolehKelolaAkun } from "@/lib/roles";
import { adminAuth } from "@/lib/firebase-admin";
import { catatLog } from "@/lib/sheets";

/** POST /api/akun/reset-alert → reset password semua akun ALERT (super admin). */
export async function POST(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehKelolaAkun(s.peran)) return Response.json({ pesan: "Hanya super admin." }, { status: 403 });

  const body = await req.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password.trim() : "";
  if (password.length < 8) return Response.json({ pesan: "Password minimal 8 karakter." }, { status: 400 });

  try {
    const auth = adminAuth();
    let direset = 0;
    let pageToken: string | undefined;
    do {
      const res = await auth.listUsers(1000, pageToken);
      for (const u of res.users) {
        // Hanya akun ALERT (email internal alert-<...>@alert.local).
        if (!u.email?.startsWith("alert-") || !u.email.endsWith("@alert.local")) continue;
        await auth.updateUser(u.uid, { password });
        direset++;
      }
      pageToken = res.pageToken;
    } while (pageToken);
    await catatLog(s.nama || s.email, "reset-password-alert", "akses", "", "", `${direset} akun ALERT`);
    return Response.json({ direset });
  } catch (e) {
    return Response.json({ pesan: e instanceof Error ? e.message : "Gagal reset" }, { status: 500 });
  }
}
