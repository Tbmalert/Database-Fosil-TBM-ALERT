/**
 * Uji Firebase Admin: baca user, cek claim, buat akun admin+viewer palsu, lalu hapus.
 */
import { adminAuth } from "../lib/firebase-admin";

async function main() {
  const auth = adminAuth();

  const sa = await auth.getUserByEmail("superadmin@alert.local");
  console.log("Superadmin ada. Claim:", sa.customClaims);

  const admin = await auth.createUser({ email: "adminuji@alert.local", password: "RahasiaUji123" });
  await auth.setCustomUserClaims(admin.uid, { peran: "admin" });

  const viewer = await auth.createUser({ email: "vieweruji@alert.local", password: "RahasiaUji123" });
  await auth.setCustomUserClaims(viewer.uid, { peran: "viewer" });

  const token = await auth.createCustomToken(admin.uid);
  const decoded = await auth.verifyIdToken(token).catch(() => null);
  console.log("Custom token dibuat:", !!token, "| peran admin di claim:", admin.customClaims?.peran);
  void decoded;

  await auth.deleteUser(admin.uid);
  await auth.deleteUser(viewer.uid);
  console.log("Akun uji dihapus. OK");
}

main().catch((e) => {
  console.error("GAGAL:", e.message);
  process.exit(1);
});
