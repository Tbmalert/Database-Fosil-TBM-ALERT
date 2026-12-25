import { sesiApi } from "@/lib/auth";
import { bolehKelolaAkun, peranSchema, usernameSchema, passwordSchema, usernameKeEmail } from "@/lib/roles";
import { adminAuth } from "@/lib/firebase-admin";
import { daftarAkun } from "@/lib/akun";

/** GET /api/akun → daftar akun (super admin). */
export async function GET() {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehKelolaAkun(s.peran)) return Response.json({ pesan: "Hanya super admin." }, { status: 403 });
  return Response.json(await daftarAkun());
}

/** POST /api/akun → buat akun {username, password, peran}. */
export async function POST(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehKelolaAkun(s.peran)) return Response.json({ pesan: "Hanya super admin." }, { status: 403 });

  const body = await req.json().catch(() => null);
  const u = usernameSchema.safeParse(body?.username);
  const p = passwordSchema.safeParse(body?.password);
  const r = peranSchema.safeParse(body?.peran);
  if (!u.success) return Response.json({ pesan: u.error.issues[0].message }, { status: 400 });
  if (!p.success) return Response.json({ pesan: p.error.issues[0].message }, { status: 400 });
  if (!r.success) return Response.json({ pesan: "Peran tidak valid" }, { status: 400 });

  const email = usernameKeEmail(u.data);
  try {
    const baru = await adminAuth().createUser({ email, password: p.data, displayName: u.data });
    await adminAuth().setCustomUserClaims(baru.uid, { peran: r.data });
    return Response.json({ ok: true, uid: baru.uid }, { status: 201 });
  } catch (e) {
    const pesan = (e as { code?: string }).code === "auth/email-already-exists"
      ? "Username sudah dipakai."
      : "Gagal membuat akun.";
    return Response.json({ pesan }, { status: 400 });
  }
}

/** PATCH /api/akun → {uid, peran?} | {uid, password?} | {uid, nonaktif?}. */
export async function PATCH(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehKelolaAkun(s.peran)) return Response.json({ pesan: "Hanya super admin." }, { status: 403 });

  const body = await req.json().catch(() => null);
  const uid = typeof body?.uid === "string" ? body.uid : "";
  if (!uid) return Response.json({ pesan: "uid wajib" }, { status: 400 });
  if (uid === s.uid && (body?.peran !== undefined || body?.nonaktif === true)) {
    return Response.json({ pesan: "Tidak bisa mengubah peran/menonaktifkan akun sendiri." }, { status: 400 });
  }
  const auth = adminAuth();
  try {
    if (body?.peran !== undefined) {
      const r = peranSchema.safeParse(body.peran);
      if (!r.success) return Response.json({ pesan: "Peran tidak valid" }, { status: 400 });
      await auth.setCustomUserClaims(uid, { peran: r.data });
      await auth.revokeRefreshTokens(uid);
      return Response.json({ ok: true, pesan: "Peran diubah. Pengguna harus login ulang." });
    }
    if (body?.password !== undefined) {
      const p = passwordSchema.safeParse(body.password);
      if (!p.success) return Response.json({ pesan: p.error.issues[0].message }, { status: 400 });
      await auth.updateUser(uid, { password: p.data });
      await auth.revokeRefreshTokens(uid);
      return Response.json({ ok: true, pesan: "Password diganti. Pengguna harus login ulang." });
    }
    if (body?.nonaktif !== undefined) {
      await auth.updateUser(uid, { disabled: Boolean(body.nonaktif) });
      await auth.revokeRefreshTokens(uid);
      return Response.json({ ok: true, pesan: body.nonaktif ? "Akun dinonaktifkan." : "Akun diaktifkan." });
    }
    return Response.json({ pesan: "Tidak ada perubahan" }, { status: 400 });
  } catch {
    return Response.json({ pesan: "Gagal menyimpan perubahan." }, { status: 400 });
  }
}
