/** Uji pencabutan: hapus claim peran + cabut token viewer palsu. */
import { adminAuth } from "../lib/firebase-admin";
async function main() {
  const a = adminAuth();
  const u = await a.getUserByEmail("vieweruji@alert.local");
  await a.setCustomUserClaims(u.uid, {});
  await a.revokeRefreshTokens(u.uid);
  console.log("claim dicabut + token dicabut:", u.uid);
}
main().catch((e) => { console.error("GAGAL:", e.message); process.exit(1); });
