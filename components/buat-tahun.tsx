"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Tombol + form buat sheet tahun baru (admin ke atas). */
export function BuatTahun() {
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const [tahun, setTahun] = useState("");
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");

  async function buat(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    setPesan("");
    setLoading(true);
    try {
      const res = await fetch("/api/tahun", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tahun: tahun.trim() }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGalat(j.pesan || "Gagal membuat tahun");
        return;
      }
      setPesan(j.pesan || "Tahun dibuat.");
      setTahun("");
      router.refresh();
      setTimeout(() => setBuka(false), 1500);
    } catch {
      setGalat("Gagal membuat tahun. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  if (!buka) {
    return (
      <Button variant="outline" size="sm" onClick={() => setBuka(true)}>
        + Tahun baru
      </Button>
    );
  }

  return (
    <form onSubmit={buat} className="flex items-end gap-2">
      <div className="w-28">
        <Input
          inputMode="numeric"
          placeholder="2027"
          value={tahun}
          onChange={(e) => setTahun(e.target.value)}
          className="h-9 text-center"
          autoFocus
          required
        />
      </div>
      <Button type="submit" size="sm" disabled={loading}>
        {loading ? "Membuat…" : "Buat"}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={() => setBuka(false)}>
        Batal
      </Button>
      {galat && <p className="text-sm text-destructive">{galat}</p>}
      {pesan && <p className="text-sm text-[#16A34A]">{pesan}</p>}
    </form>
  );
}
