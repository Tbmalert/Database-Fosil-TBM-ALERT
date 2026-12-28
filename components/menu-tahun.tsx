"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";

/**
 * Menu titik tiga untuk card satu tahun di halaman Data:
 * Edit (buat ulang sheet), Hapus (sheet), Copy (tautan), Pengaturan (halaman setting).
 * Hapus mensyaratkan konfirmasi mengetik nomor tahun.
 */
export function MenuTahun({ tahun, bolehTulis }: { tahun: string; bolehTulis: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [terbuka, setTerbuka] = useState(false);
  const [hapusBuka, setHapusBuka] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState("");
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState("");

  async function salinTautan() {
    await navigator.clipboard.writeText(`${window.location.origin}/data/${tahun}`);
    toast("Tersalin");
    setTerbuka(false);
  }

  async function hapus() {
    setLoading(true);
    setGalat("");
    try {
      const res = await fetch(`/api/tahun/${tahun}`, { method: "DELETE" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGalat(j.pesan || "Gagal menghapus");
        return;
      }
      setHapusBuka(false);
      router.refresh();
    } catch {
      setGalat("Gagal menghapus. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Pengaturan tahun ${tahun}`}
        className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setTerbuka((v) => !v);
        }}
      >
        ⋮
      </button>
      {terbuka && (
        <div className="absolute right-2 top-10 z-20 w-40 rounded-md border border-border bg-card py-1 shadow-[0_4px_12px_rgba(0,0,0,0.10)]">
          {bolehTulis ? (
            <>
              <Link
                href={`/data/${tahun}?edit=1`}
                className="block px-3 py-2 text-sm hover:bg-secondary"
                onClick={() => setTerbuka(false)}
              >
                Edit
              </Link>
              <button
                type="button"
                className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary"
                onClick={() => {
                  setTerbuka(false);
                  setHapusBuka(true);
                }}
              >
                Hapus
              </button>
            </>
          ) : null}
          <button
            type="button"
            className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary"
            onClick={salinTautan}
          >
            Copy link
          </button>
          <div className="border-t border-border">
            <Link
              href="/setting"
              className="block px-3 py-2 text-sm hover:bg-secondary"
              onClick={() => setTerbuka(false)}
            >
              Pengaturan
            </Link>
          </div>
        </div>
      )}

      {hapusBuka && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setHapusBuka(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg border bg-card p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-semibold">Hapus sheet {tahun}?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Semua data angkatan {tahun} ikut terhapus. Ketik <b>{tahun}</b> untuk konfirmasi.
            </p>
            <input
              value={konfirmasi}
              onChange={(e) => setKonfirmasi(e.target.value)}
              placeholder={tahun}
              className="mt-3 h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
              autoFocus
            />
            {galat && <p className="mt-2 text-sm text-destructive">{galat}</p>}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-border px-3 py-2 text-sm hover:bg-secondary"
                onClick={() => setHapusBuka(false)}
                disabled={loading}
              >
                Batal
              </button>
              <button
                type="button"
                className="rounded-md border border-destructive bg-card px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/5"
                onClick={hapus}
                disabled={loading || konfirmasi.trim() !== tahun}
              >
                {loading ? "Menghapus…" : "Ya, hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
