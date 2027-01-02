import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
const app = initializeApp({ apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID });
const cred = await signInWithEmailAndPassword(getAuth(app), "superadmin@alert.local", "RahasiaUji123");
const idToken = await cred.user.getIdToken();
const res = await fetch("https://database.tbmalert.com/api/session", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ idToken, login: "superadmin@alert.local" }) });
const cookie = (res.headers.get("set-cookie")||"").split(";")[0];
const r = await fetch("https://database.tbmalert.com/data/2022/5", { headers: { cookie }, redirect: "manual" });
const body = await r.text();
console.log("status:", r.status);
console.log("portal di HTML:", (body.match(/cetak-detail-portal/g)||[]).length);
console.log("print-detail class:", (body.match(/print-detail/g)||[]).length);
console.log("logo tbm-96:", (body.match(/tbm-96/g)||[]).length);
console.log("logo tbm.png:", (body.match(/tbm\.png/g)||[]).length);
console.log("Nama muncul:", (body.match(/Alya Ilyasa/gi)||[]).length);
// cari posisi semua "Alya"
let i = 0; const pos = [];
while ((i = body.indexOf("Alya", i)) !== -1 && pos.length < 10) { pos.push(i); i += 1; }
console.log("posisi Alya:", pos);
