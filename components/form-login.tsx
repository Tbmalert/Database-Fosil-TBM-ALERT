"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase-client";
import { normalisasiLogin, usernameKeEmail, nomorAlertKeUsername } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Mode = "admin" | "alert";

export function FormLogin() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("alert");
  const [login, setLogin] = useState("");
  const [nama, setNama] = useState("");
  const [nomorAlert, setNomorAlert] = useState("");
  const [password, setPassword] = useState("");
  const [lihat, setLihat] = useState(false);
  const [galat, setGalat] = useState("");
  const [loading, setLoading] = useState(false);

  async function masuk(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    setLoading(true);
    try {
      let username: string;
      if (mode === "alert") {
        const usernameAlert = nomorAlertKeUsername(nomorAlert);
        if (!usernameAlert) {
          setGalat("Format nomor alert salah. Contoh: 2025/XXVII/02");
          return;
        }
        username = usernameAlert;
      } else {
        username = normalisasiLogin(login);
      }
      const kred = await signInWithEmailAndPassword(firebaseAuth(), usernameKeEmail(username), password);
      // Validasi tambahan mode ALERT: nama yang diketik harus cocok akun.
      if (mode === "alert") {
        const tampil = (kred.user.displayName || "").trim().toLowerCase();
        const ketik = nama.trim().toLowerCase();
        if (!ketik || !tampil.includes(ketik)) {
          await firebaseAuth().signOut();
          setGalat("Nama tidak cocok dengan nomor alert tersebut.");
          return;
        }
      }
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
      setGalat(mode === "alert" ? "Nama, nomor alert, atau password salah." : "Username atau password salah.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={masuk} className="space-y-3.5 rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      {/* Pilih mode login */}
      <div className="grid grid-cols-2 gap-1 rounded-md border border-border p-1">
        {(["alert", "admin"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setGalat("");
            }}
            className={cn(
              "rounded px-2 py-1.5 text-sm font-semibold transition",
              mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
            )}
          >
            {m === "alert" ? "ALERT" : "Administrator"}
          </button>
        ))}
      </div>

      {mode === "alert" ? (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="nama">Nama lengkap</Label>
            <Input
              id="nama"
              autoComplete="name"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nomor">Nomor alert</Label>
            <Input
              id="nomor"
              placeholder="2025/XXVII/02"
              autoCapitalize="characters"
              value={nomorAlert}
              onChange={(e) => setNomorAlert(e.target.value)}
              required
            />
          </div>
        </>
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor="login">Username</Label>
          <Input
            id="login"
            autoComplete="username"
            autoCapitalize="none"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            required
          />
        </div>
      )}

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
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
            Memverifikasi…
          </span>
        ) : (
          "Masuk"
        )}
      </Button>
    </form>
  );
}
