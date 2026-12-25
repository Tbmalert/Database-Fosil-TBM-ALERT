/**
 * Uji Firebase Admin: baca user, cek claim, buat lalu hapus akun uji sementara.
 */
import { adminAuth } from "../lib/firebase-admin";

async function main() {
  const auth = adminAuth();

  const sa = await auth.getUserByEmail("superadmin@alert.local");
  console.log("Superadmin ada. Claim:", sa.customClaims);

  const admin = await auth.createUser({ email: "uji-admin@alert.local", password: "RahasiaUji123" });
  await auth.setCustomUserClaims(admin.uid, { peran: "admin" });

  const viewer = await auth.createUser({ email: "uji-viewer@alert.local", password: "RahasiaUji123" });
  await auth.setCustomUserClaims(viewer.uid, { peran: "viewer" });

  const diadmin = await auth.getUser(admin.uid);
  console.log("Claim admin terbaca:", diadmin.customClaims?.peran);

  await auth.deleteUser(admin.uid);
  await auth.deleteUser(viewer.uid);
  console.log("Akun uji dihapus. OK");
}

main().catch((e) => {
  console.error("GAGAL:", e.message);
  process.exit(1);
});
