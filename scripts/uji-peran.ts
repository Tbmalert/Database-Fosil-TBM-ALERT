/** Buat/hapus akun viewer palsu untuk uji peran. */
import { adminAuth } from "../lib/firebase-admin";
import { usernameKeEmail } from "../lib/roles";

async function main() {
  const auth = adminAuth();
  const email = usernameKeEmail("vieweruji");
  try { await auth.deleteUser((await auth.getUserByEmail(email)).uid); } catch {}
  const u = await auth.createUser({ email, password: "RahasiaUji123" });
  await auth.setCustomUserClaims(u.uid, { peran: "viewer" });
  console.log("viewer dibuat:", email, u.uid);
}
main().catch((e) => { console.error("GAGAL:", e.message); process.exit(1); });
