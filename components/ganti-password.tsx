"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, updatePassword } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function GantiPassword({ email }: { email: string }) {
  const router = useRouter();
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [ulang, setUlang] = useState("");
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");
  const [loading, setLoading] = useState(false);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    setPesan("");
    if (baru.length < 8) return setGalat("Password baru minimal 8 karakter.");
    if (baru !== ulang) return setGalat("Ulangi password baru tidak sama.");
    setLoading(true);
    try {
      const auth = firebaseAuth();
      const kred = await signInWithEmailAndPassword(auth, email, lama);
      await updatePassword(kred.user, baru);
      await fetch("/api/session", { method: "DELETE" });
      setPesan("Password diganti. Silakan login lagi.");
      setTimeout(() => {
        router.replace("/login");
        router.refresh();
      }, 1200);
    } catch {
      setGalat("Password lama salah, atau password baru tidak memenuhi syarat.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={kirim} className="mt-4 max-w-sm space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="lama">Password lama</Label>
        <Input id="lama" type="password" value={lama} onChange={(e) => setLama(e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="baru">Password baru (min. 8)</Label>
        <Input id="baru" type="password" value={baru} onChange={(e) => setBaru(e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ulang">Ulangi password baru</Label>
        <Input id="ulang" type="password" value={ulang} onChange={(e) => setUlang(e.target.value)} required />
      </div>
      {galat && <p className="text-sm text-destructive">{galat}</p>}
      {pesan && <p className="text-sm text-green-700">{pesan}</p>}
      <Button type="submit" disabled={loading}>
        {loading ? "Menyimpan…" : "Simpan password"}
      </Button>
    </form>
  );
}
