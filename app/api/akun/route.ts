import { sesiApi } from "@/lib/auth";
import { bolehKelolaAkun, bolehKelolaAkunTulis, peranSchema, jabatanSchema, usernameSchema, passwordSchema, usernameKeEmail, nomorAlertKeUsername } from "@/lib/roles";
import { adminAuth } from "@/lib/firebase-admin";
import { daftarAkun } from "@/lib/akun";

/** GET /api/akun → daftar akun (admin ke atas). */
export async function GET() {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehKelolaAkunTulis(s.peran)) return Response.json({ pesan: "Hanya admin." }, { status: 403 });
  return Response.json(await daftarAkun());
}

/** POST /api/akun → buat akun. Body: {nama?, nomorAlert?, username?, password, peran}. */
export async function POST(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehKelolaAkunTulis(s.peran)) return Response.json({ pesan: "Hanya admin." }, { status: 403 });

  const body = await req.json().catch(() => null);
  const p = passwordSchema.safeParse(body?.password);
  const r = peranSchema.safeParse(body?.peran);
  if (!p.success) return Response.json({ pesan: p.error.issues[0].message }, { status: 400 });
  if (!r.success) return Response.json({ pesan: "Peran tidak valid" }, { status: 400 });

  // Kalau ada nomor alert, username diambil dari nomor alert; kalau tidak, dari username manual.
  let username = "";
  if (typeof body?.nomorAlert === "string" && body.nomorAlert.trim()) {
    const nomor = nomorAlertKeUsername(body.nomorAlert);
    if (!nomor) return Response.json({ pesan: "Format nomor alert tidak valid" }, { status: 400 });
    username = nomor;
  } else {
    const u = usernameSchema.safeParse(body?.username);
    if (!u.success) return Response.json({ pesan: u.error.issues[0].message }, { status: 400 });
    username = u.data;
  }
  const nama = typeof body?.nama === "string" && body.nama.trim() ? body.nama.trim() : username;

  const email = usernameKeEmail(username);
  try {
    const baru = await adminAuth().createUser({ email, password: p.data, displayName: nama });
    const claims: Record<string, unknown> = { peran: r.data };
    if (typeof body?.nomorAlert === "string" && body.nomorAlert.trim()) {
      claims.nomorAlert = body.nomorAlert.trim();
    }
    if (typeof body?.jabatan === "string" && body.jabatan.trim()) {
      const j = jabatanSchema.safeParse(body.jabatan);
      if (!j.success) return Response.json({ pesan: "Jabatan tidak valid" }, { status: 400 });
      claims.jabatan = j.data;
    }
    await adminAuth().setCustomUserClaims(baru.uid, claims);
    return Response.json({ ok: true, uid: baru.uid }, { status: 201 });
  } catch (e) {
    const pesan = (e as { code?: string }).code === "auth/email-already-exists"
      ? "Username/nomor alert sudah dipakai."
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
      const lama = (await auth.getUser(uid)).customClaims ?? {};
      await auth.setCustomUserClaims(uid, { ...lama, peran: r.data });
      await auth.revokeRefreshTokens(uid);
      return Response.json({ ok: true, pesan: "Peran diubah. Pengguna harus login ulang." });
    }
    if (body?.nama !== undefined || body?.nomorAlert !== undefined) {
      const patch: { displayName?: string } = {};
      if (typeof body.nama === "string" && body.nama.trim()) patch.displayName = body.nama.trim();
      if (body.nomorAlert !== undefined) {
        const nomor = typeof body.nomorAlert === "string" ? body.nomorAlert.trim() : "";
        if (nomor && !nomorAlertKeUsername(nomor)) {
          return Response.json({ pesan: "Format nomor alert tidak valid" }, { status: 400 });
        }
        const lama = (await auth.getUser(uid)).customClaims ?? {};
        const claims = { ...lama };
        if (nomor) claims.nomorAlert = nomor; else delete claims.nomorAlert;
        await auth.setCustomUserClaims(uid, claims);
      }
      if (Object.keys(patch).length) await auth.updateUser(uid, patch);
      await auth.revokeRefreshTokens(uid);
      return Response.json({ ok: true, pesan: "Akun diperbarui. Pengguna harus login ulang." });
    }
    if (body?.jabatan !== undefined) {
      const j = jabatanSchema.safeParse(body.jabatan);
      if (!j.success) return Response.json({ pesan: "Jabatan tidak valid" }, { status: 400 });
      const lama = (await auth.getUser(uid)).customClaims ?? {};
      const baru = { ...lama };
      if (j.data === "anggota") delete baru.jabatan; else baru.jabatan = j.data;
      await auth.setCustomUserClaims(uid, baru);
      await auth.revokeRefreshTokens(uid);
      return Response.json({ ok: true, pesan: "Jabatan diubah. Pengguna harus login ulang." });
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

/** DELETE /api/akun?uid=… → hapus akun permanen (super admin saja). */
export async function DELETE(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  if (!bolehKelolaAkun(s.peran)) return Response.json({ pesan: "Hanya super admin." }, { status: 403 });

  const uid = new URL(req.url).searchParams.get("uid") ?? "";
  if (!uid) return Response.json({ pesan: "uid wajib" }, { status: 400 });
  if (uid === s.uid) return Response.json({ pesan: "Tidak bisa menghapus akun sendiri." }, { status: 400 });

  try {
    await adminAuth().deleteUser(uid);
    return Response.json({ ok: true, pesan: "Akun dihapus permanen." });
  } catch {
    return Response.json({ pesan: "Gagal menghapus akun." }, { status: 400 });
  }
}
