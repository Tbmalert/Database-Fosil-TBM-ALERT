"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";

/**
 * Dialog pengaturan satu sheet tahun: ganti nama sheet (bisa 4 digit atau
 * nama custom), sembunyikan/tampilkan, dan hapus sheet.
 * Dipakai card tahun (menu ⋮) dan tombol pengaturan di halaman tabel.
 */
export function DialogPengaturanTahun({
  tahun,
  tersembunyi: tersembunyiAwal = false,
  bolehTulis,
  buka,
  tutup,
}: {
  tahun: string;
  /** Status tersembunyi saat ini (dari server). */
  tersembunyi?: boolean;
  bolehTulis: boolean;
  buka: boolean;
  tutup: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [nama, setNama] = useState(tahun);
  const [tersembunyi, setTersembunyi] = useState(tersembunyiAwal);
  const [hapusBuka, setHapusBuka] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState("");
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState("");

  if (!buka) return null;

  async function simpan() {
    setLoading(true);
    setGalat("");
    try {
      const res = await fetch(`/api/tahun/${encodeURIComponent(tahun)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama: nama.trim(), tersembunyi }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGalat(j.pesan || "Gagal menyimpan pengaturan");
        return;
      }
      toast("Pengaturan disimpan");
      tutup();
      router.refresh();
      if (nama.trim() !== tahun && nama.trim()) {
        router.push(`/data/${encodeURIComponent(nama.trim())}`);
      }
    } catch {
      setGalat("Gagal menyimpan pengaturan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  async function hapus() {
    setLoading(true);
    setGalat("");
    try {
      const res = await fetch(`/api/tahun/${encodeURIComponent(tahun)}`, { method: "DELETE" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGalat(j.pesan || "Gagal menghapus");
        return;
      }
      setHapusBuka(false);
      tutup();
      router.push("/data");
      router.refresh();
    } catch {
      setGalat("Gagal menghapus. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
      onClick={tutup}
    >
      <div
        className="w-full max-w-sm rounded-lg border bg-card p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {hapusBuka ? (
          <>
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
          </>
        ) : (
          <>
            <p className="font-semibold">Pengaturan tahun {tahun}</p>

            {bolehTulis && (
              <>
                <label className="mt-4 block text-xs font-semibold text-muted-foreground">
                  Nama sheet / tahun
                </label>
                <input
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
                  placeholder="2024 atau nama custom"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Mengubah nama sheet di spreadsheet. Tautan lama tidak lagi berlaku.
                </p>

                <label className="mt-3 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={tersembunyi}
                    onChange={(e) => setTersembunyi(e.target.checked)}
                  />
                  Sembunyikan dari daftar tahun
                </label>
              </>
            )}
            {!bolehTulis && (
              <p className="mt-3 text-sm text-muted-foreground">
                Hanya admin yang bisa mengubah pengaturan tahun.
              </p>
            )}

            {galat && <p className="mt-2 text-sm text-destructive">{galat}</p>}
            <div className="mt-4 flex items-center justify-between gap-2">
              {bolehTulis ? (
                <button
                  type="button"
                  className="text-sm text-destructive hover:underline"
                  onClick={() => setHapusBuka(true)}
                  disabled={loading}
                >
                  Hapus sheet
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded-md border border-border px-3 py-2 text-sm hover:bg-secondary"
                  onClick={tutup}
                  disabled={loading}
                >
                  Batal
                </button>
                {bolehTulis && (
                  <button
                    type="button"
                    className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                    onClick={simpan}
                    disabled={loading || !nama.trim()}
                  >
                    {loading ? "Menyimpan…" : "Simpan"}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
