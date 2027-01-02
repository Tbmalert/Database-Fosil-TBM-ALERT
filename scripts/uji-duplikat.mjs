import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
const app = initializeApp({ apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID });
const cred = await signInWithEmailAndPassword(getAuth(app), "superadmin@alert.local", "RahasiaUji123");
const idToken = await cred.user.getIdToken();
const res = await fetch("https://database.tbmalert.com/api/session", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ idToken, login: "superadmin@alert.local" }) });
const cookie = (res.headers.get("set-cookie")||"").split(";")[0];
const r = await fetch("https://database.tbmalert.com/data/2022/5", { headers: { cookie }, redirect: "manual" });
const body = await r.text();
// Struktur body: index semua kemunculan "tbm.png" dan "Alya"
const marks = [];
for (const m of body.matchAll(/tbm\.png/g)) marks.push(["logo", m.index]);
for (const m of body.matchAll(/Alya Ilyasa/g)) marks.push(["nama", m.index]);
marks.sort((a,b)=>a[1]-b[1]);
console.log("urutan kemunculan:");
for (const [t, i] of marks) console.log(`  ${i}: ${t} → ${body.slice(Math.max(0,i-80), i+40).replace(/\n/g," ")}`);
