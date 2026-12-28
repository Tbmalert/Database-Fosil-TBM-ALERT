import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { readFileSync } from "fs";

const app = initializeApp({ apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID });
const auth = getAuth(app);
const email = process.argv[2], pass = process.argv[3];
const cred = await signInWithEmailAndPassword(auth, email, pass);
const idToken = await cred.user.getIdToken();
const base = process.argv[4] || "http://localhost:3210";
const res = await fetch(base + "/api/session", {
  method: "POST", headers: {"Content-Type":"application/json"},
  body: JSON.stringify({ idToken, login: email }),
});
const setCookie = res.headers.get("set-cookie") || "";
const cookie = setCookie.split(";")[0];
console.log("session_status", res.status, "cookie_len", cookie.length);
for (const path of ["/", "/dashboard", "/landing-hero.jpg"]) {
  const r = await fetch(base + path, { headers: { cookie }, redirect: "manual" });
  console.log(path, r.status, r.headers.get("content-type") || "");
}
