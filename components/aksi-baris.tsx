"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TombolHapus } from "@/components/tombol-hapus";
import { teksFosil } from "@/lib/teks-fosil";
import { tautanWa, tautanIg, tautanLine } from "@/lib/tautan-kontak";
import { cn } from "@/lib/utils";
import type { Anggota } from "@/lib/schema";

/**
 * Aksi satu baris: WhatsApp, edit, hapus, share, copy.
 * Share/copy menghasilkan teks fosil rapi (blok per baris) + tautan.
 */
export function AksiBaris({
  tahun,
  a,
  bolehTulis: boleh,
}: {
  tahun: string;
  a: Anggota;
  bolehTulis: boolean;
}) {
  const [terbuka, setTerbuka] = useState(false);
  const [pesan, setPesan] = useState("");
  const [shareBuka, setShareBuka] = useState(false);
  const [modeShare, setModeShare] = useState<"qr" | "teks">("qr");
  const [qrData, setQrData] = useState("");
  const jalur = `/data/${tahun}/${a.ID}`;
  const wa = tautanWa(a["Nomor HP"]);
  const ig = tautanIg(a["Instagram"]);
  const line = tautanLine(a["ID Line"]);

  // Ambil QR saat popup share dibuka & mode QR terpilih.
  useEffect(() => {
    if (!shareBuka || modeShare !== "qr") return;
    let aktif = true;
    fetch(`/api/qr?tahun=${encodeURIComponent(tahun)}&id=${encodeURIComponent(a.ID)}`)
      .then((r) => r.json())
      .then((j) => {
        if (aktif && j.qr) setQrData(j.qr);
      })
      .catch(() => {});
    return () => {
      aktif = false;
    };
  }, [shareBuka, modeShare, tahun, a.ID]);

  /** URL absolut hanya saat dibutuhkan (window belum ada saat prerender). */
  function urlAbsol(): string {
    return `${window.location.origin}${jalur}`;
  }

  async function bagikan(teks: string) {
    const url = urlAbsol();
    if (navigator.share) {
      try {
        await navigator.share({ title: a["Nama Lengkap"], text: teks, url });
        return;
      } catch {
        /* batal → fallback copy */
      }
    }
    await navigator.clipboard.writeText(`${teks}\n${url}`);
    setPesan("Tersalin");
    setTimeout(() => setPesan(""), 1500);
  }

  async function salin(teks: string) {
    await navigator.clipboard.writeText(teks);
    setPesan("Tersalin");
    setTimeout(() => setPesan(""), 1500);
  }

  return (
    <div className="relative flex items-center justify-end gap-1 print:hidden">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-xs"
        onClick={() => setTerbuka((v) => !v)}
        aria-label={`Aksi ${a["Nama Lengkap"]}`}
      >
        ⋮
      </Button>
      {terbuka && (
        <div className="absolute right-0 top-full z-10 mt-1 w-44 rounded-md border border-border bg-card py-1 shadow-[0_4px_12px_rgba(0,0,0,0.10)]">
          <Link
            href={`/data/${tahun}/${a.ID}/edit`}
            className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary"
          >
            Edit
          </Link>
          <button
            type="button"
            className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary"
            onClick={() => {
              setTerbuka(false);
              setShareBuka(true);
            }}
          >
            Share
          </button>
          <button
            type="button"
            className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary"
            onClick={() => {
              salin(teksFosil(a, urlAbsol()));
              setTerbuka(false);
            }}
          >
            Copy
          </button>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary"
              onClick={() => setTerbuka(false)}
            >
              WhatsApp
            </a>
          )}
          {ig && (
            <a
              href={ig}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary"
              onClick={() => setTerbuka(false)}
            >
              Instagram
            </a>
          )}
          {line && (
            <a
              href={line}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary"
              onClick={() => setTerbuka(false)}
            >
              LINE
            </a>
          )}
          {boleh && (
            <div className="border-t border-border pt-1">
              <TombolHapus tahun={tahun} id={a.ID} nama={a["Nama Lengkap"]} variant="menu" />
            </div>
          )}
        </div>
      )}
      {pesan && <span className="text-xs text-primary">{pesan}</span>}

      {/* Popup pilihan share: QR atau teks */}
      {shareBuka && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setShareBuka(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-border bg-card p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-semibold">Bagikan {a["Nama Lengkap"]}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setModeShare("qr")}
                className={cn(
                  "rounded-md border p-3 text-sm font-semibold transition",
                  modeShare === "qr"
                    ? "border-primary bg-accent text-primary"
                    : "border-border text-muted-foreground hover:bg-secondary"
                )}
              >
                QR
              </button>
              <button
                type="button"
                onClick={() => setModeShare("teks")}
                className={cn(
                  "rounded-md border p-3 text-sm font-semibold transition",
                  modeShare === "teks"
                    ? "border-primary bg-accent text-primary"
                    : "border-border text-muted-foreground hover:bg-secondary"
                )}
              >
                Teks
              </button>
            </div>

            {modeShare === "qr" ? (
              <div className="mt-3 flex flex-col items-center gap-2">
                {qrData ? (
                  <>
                    <img src={qrData} alt={`QR ${a["Nama Lengkap"]}`} width={180} height={180} className="rounded-md border" />
                    <button
                      type="button"
                      className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-secondary"
                      onClick={() => salin(qrData)}
                    >
                      Salin QR
                    </button>
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground">Memuat QR…</span>
                )}
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                <p className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-md bg-secondary p-3 text-xs text-muted-foreground">
                  {teksFosil(a, urlAbsol())}
                </p>
                <button
                  type="button"
                  className="w-full rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white"
                  onClick={() => bagikan(teksFosil(a, urlAbsol()))}
                >
                  Bagikan teks
                </button>
              </div>
            )}

            <button
              type="button"
              className="mt-3 w-full rounded-md border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-secondary"
              onClick={() => setShareBuka(false)}
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
