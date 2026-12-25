import { useEffect, useState } from "react";
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

const cfg = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
};

let app: FirebaseApp | undefined;
let auth: Auth | undefined;

export function firebaseAuth(): Auth {
  if (auth) return auth;
  app = getApps().length ? getApps()[0] : initializeApp(cfg);
  auth = getAuth(app);
  return auth;
}

/** Hook kecil: hanya untuk komponen klien yang butuh Auth. */
export function useFirebaseAuth(): Auth | null {
  const [a, setA] = useState<Auth | null>(null);
  useEffect(() => setA(firebaseAuth()), []);
  return a;
}
