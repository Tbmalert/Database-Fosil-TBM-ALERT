"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function InitDataButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [hasil, setHasil] = useState<{ sheet: string; aksi: string }[] | null>(null);
  const [galat, setGalat] = useState("");

  async function jalankan() {
    setLoading(true);
    setGalat("");
    setHasil(null);
    try {
      const res = await fetch("/api/setting", { method: "POST" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGalat(j.pesan || "Init gagal");
        return;
      }
      setHasil(j.hasil);
      router.refresh();
    } catch {
      setGalat("Init gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  const labelAksi: Record<string, string> = {
    dibuat: "dibuat",
    "header-diperbaiki": "header diperbaiki",
    "sudah-benar": "sudah benar",
  };

  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="font-semibold">Init data</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Membuat atau memperbaiki sheet bantu <b>Log</b> dan <b>Terhapus</b> di spreadsheet.
        Aman dijalankan berulang; sheet yang sudah benar tidak disentuh.
      </p>
      <Button className="mt-3" onClick={jalankan} disabled={loading}>
        {loading ? "Menjalankan…" : "Jalankan init data"}
      </Button>
      {galat && <p className="mt-3 text-sm text-destructive">{galat}</p>}
      {hasil && (
        <ul className="mt-3 space-y-1 text-sm">
          {hasil.map((h) => (
            <li key={h.sheet}>
              <span className="font-semibold">{h.sheet}</span>: {labelAksi[h.aksi] ?? h.aksi}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
