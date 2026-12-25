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
    <form onSubmit={masuk} className="space-y-3.5 rounded-xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
      <div className="space-y-1.5">
        <Label htmlFor="login" className="text-white/75">Username atau nomor HP</Label>
        <Input
          id="login"
          autoComplete="username"
          autoCapitalize="none"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          className="border-white/15 bg-white/5 text-white placeholder:text-white/30"
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-white/75">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={lihat ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="border-white/15 bg-white/5 pr-20 text-white placeholder:text-white/30"
          />
          <button
            type="button"
            onClick={() => setLihat((v) => !v)}
            aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"}
            className="absolute right-1 top-1 h-9 rounded px-2 text-sm text-white/60 hover:text-white"
          >
            {lihat ? "Sembunyikan" : "Lihat"}
          </button>
        </div>
      </div>
      {galat && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/15 px-3 py-2 text-sm text-red-300">
          {galat}
        </p>
      )}
      <Button
        type="submit"
        className="w-full bg-primary text-black hover:bg-[#F97455]"
        disabled={loading}
      >
        {loading ? "Memproses…" : "Masuk"}
      </Button>
    </form>
  );
}
