/**
 * Buat akun super admin pertama (sekali jalan).
 * Pakai: npm run buat:superadmin -- <username> <password>
 */
import { adminAuth } from "../lib/firebase-admin";
import { normalisasiLogin, usernameKeEmail, usernameSchema, passwordSchema } from "../lib/roles";

async function main() {
  const [usernameArg, password] = process.argv.slice(2);
  if (!usernameArg || !password) {
    console.error("Pakai: npm run buat:superadmin -- <username> <password>");
    process.exit(1);
  }
  const username = usernameSchema.parse(normalisasiLogin(usernameArg));
  const pass = passwordSchema.parse(password);
  const email = usernameKeEmail(username);
  const auth = adminAuth();

  let uid: string;
  try {
    const u = await auth.getUserByEmail(email);
    uid = u.uid;
    await auth.updateUser(uid, { password: pass });
    console.log("Akun sudah ada, password diperbarui:", email);
  } catch {
    const u = await auth.createUser({ email, password: pass, displayName: username });
    uid = u.uid;
    console.log("Akun dibuat:", email);
  }

  await auth.setCustomUserClaims(uid, { peran: "superadmin" });
  console.log("Peran: superadmin. UID:", uid);
}

main().catch((e) => {
  console.error("GAGAL:", e.message);
  process.exit(1);
});
