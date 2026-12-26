"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

/** Tombol hapus + dialog konfirmasi yang menyebut nama. */
export function TombolHapus({
  tahun,
  id,
  nama,
  variant = "tombol",
}: {
  tahun: string;
  id: string;
  nama: string;
  /** "tombol" = tombol biasa; "menu" = item teks merah di dalam menu aksi. */
  variant?: "tombol" | "menu";
}) {
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState("");

  async function hapus() {
    setLoading(true);
    setPesan("");
    try {
      const res = await fetch(`/api/data/${tahun}/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setPesan(j.pesan || "Gagal menghapus");
        return;
      }
      router.replace(`/data/${tahun}`);
      router.refresh();
    } catch {
      setPesan("Gagal menghapus. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {variant === "menu" ? (
        <button
          type="button"
          onClick={() => setBuka(true)}
          className="block w-full px-3 py-2 text-left text-sm text-destructive hover:bg-secondary"
        >
          Hapus
        </button>
      ) : (
        <Button variant="destructive" onClick={() => setBuka(true)}>
          Hapus
        </Button>
      )}
      {buka && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-lg border bg-card p-5">
            <p className="font-medium">Hapus data ini?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {nama} akan dihapus dari sheet {tahun}. Bisa dipulihkan lagi dari halaman Terhapus.
            </p>
            {pesan && <p className="mt-2 text-sm text-destructive">{pesan}</p>}
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setBuka(false)} disabled={loading}>
                Batal
              </Button>
              <Button variant="destructive" onClick={hapus} disabled={loading}>
                {loading ? "Menghapus…" : "Ya, hapus"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
