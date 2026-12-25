import { adminAuth } from "../lib/firebase-admin";

async function main() {
  const auth = adminAuth();
  const list = await auth.listUsers(20);
  list.users.forEach((u) => console.log(u.email, JSON.stringify(u.customClaims), u.disabled));
}
main();
