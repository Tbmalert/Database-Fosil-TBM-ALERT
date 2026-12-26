"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase-client";
import { normalisasiLogin, usernameKeEmail } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function FormLogin() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [lihat, setLihat] = useState(false);
  const [galat, setGalat] = useState("");
  const [loading, setLoading] = useState(false);

  async function masuk(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    setLoading(true);
    try {
      const username = normalisasiLogin(login);
      const kred = await signInWithEmailAndPassword(firebaseAuth(), usernameKeEmail(username), password);
      const idToken = await kred.user.getIdToken();
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, login: username }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setGalat(j.pesan || "Gagal membuat sesi");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setGalat("Username atau password salah");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={masuk} className="space-y-3.5 rounded-lg border border-border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="space-y-1.5">
        <Label htmlFor="login">Username atau nomor HP</Label>
        <Input
          id="login"
          autoComplete="username"
          autoCapitalize="none"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={lihat ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="pr-20"
          />
          <button
            type="button"
            onClick={() => setLihat((v) => !v)}
            aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"}
            className="absolute right-1 top-1 h-9 rounded px-2 text-sm text-muted-foreground hover:text-foreground"
          >
            {lihat ? "Sembunyikan" : "Lihat"}
          </button>
        </div>
      </div>
      {galat && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {galat}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Memproses…" : "Masuk"}
      </Button>
    </form>
  );
}
