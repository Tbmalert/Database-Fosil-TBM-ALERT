"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TombolHapus } from "@/components/tombol-hapus";
import { teksFosil } from "@/lib/teks-fosil";
import { tautanWa, tautanIg, tautanLine } from "@/lib/tautan-kontak";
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
  const jalur = `/data/${tahun}/${a.ID}`;
  const wa = tautanWa(a["Nomor HP"]);
  const ig = tautanIg(a["Instagram"]);
  const line = tautanLine(a["ID Line"]);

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
        <div className="absolute right-0 top-full z-10 mt-1 w-44 rounded-md border border-border bg-white py-1 shadow-[0_4px_12px_rgba(0,0,0,0.10)]">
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
              bagikan(teksFosil(a, urlAbsol()));
              setTerbuka(false);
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
    </div>
  );
}
