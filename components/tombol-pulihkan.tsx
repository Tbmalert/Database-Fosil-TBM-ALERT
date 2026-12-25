"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

/** Pulihkan satu baris terhapus kembali ke sheet tahunnya. */
export function TombolPulihkan({
  nomorBaris,
  id,
  nama,
}: {
  nomorBaris: number;
  id: string;
  nama: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState("");

  async function pulih() {
    setLoading(true);
    setPesan("");
    try {
      const res = await fetch("/api/terhapus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomorBaris, id }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesan(j.pesan || "Gagal memulihkan");
        return;
      }
      router.refresh();
    } catch {
      setPesan("Gagal memulihkan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant="outline" size="sm" onClick={pulih} disabled={loading} aria-label={`Pulihkan ${nama}`}>
        {loading ? "Memulihkan…" : "Pulihkan"}
      </Button>
      {pesan && <p className="text-xs text-destructive">{pesan}</p>}
    </div>
  );
}
