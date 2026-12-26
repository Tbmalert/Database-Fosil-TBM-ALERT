"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { tautanWa, tampilHp } from "@/lib/hp";

type Hasil = {
  tahun: string;
  anggota: { ID: string; nama: string; ket: string; hp: string }[];
};

export function CariLive({ awal }: { awal: string }) {
  const [q, setQ] = useState(awal);
  const [hasil, setHasil] = useState<Hasil[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState("");
  const [selesai, setSelesai] = useState(false);
  const nomor = useRef(0);

  useEffect(() => {
    const kata = q.trim();
    if (kata.length < 2) {
      setHasil([]);
      setTotal(0);
      setGalat("");
      setSelesai(false);
      setLoading(false);
      return;
    }
    const no = ++nomor.current;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cari?q=${encodeURIComponent(kata)}`);
        const j = await res.json().catch(() => ({}));
        if (no !== nomor.current) return;
        if (!res.ok) {
          setGalat(j.pesan || "Pencarian gagal");
          setHasil([]);
          setTotal(0);
        } else {
          setGalat("");
          setHasil(j.hasil ?? []);
          setTotal(j.total ?? 0);
        }
        setSelesai(true);
      } catch {
        if (no === nomor.current) {
          setGalat("Pencarian gagal. Coba lagi.");
          setSelesai(true);
        }
      } finally {
        if (no === nomor.current) setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div>
      <div className="relative mt-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari nama… (langsung tampil)"
          autoFocus
          className="h-11 w-full rounded-md border border-input bg-card px-3 text-base"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            Mencari…
          </span>
        )}
      </div>

      {galat && <p className="mt-4 text-sm text-destructive">{galat}</p>}
      {q.trim().length < 2 ? (
        <p className="mt-4 text-sm text-muted-foreground">Isi minimal 2 huruf untuk mencari.</p>
      ) : !galat && selesai && total === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nama “{q.trim()}” tidak ditemukan di tahun mana pun.</p>
      ) : (
        <>
          <p className="angka mt-4 text-sm text-muted-foreground">
            {total} orang di {hasil.length} tahun
          </p>
          {hasil.map((g) => (
            <section key={g.tahun} className="mt-4">
              <h2 className="angka text-sm font-semibold">{g.tahun}</h2>
              <ul className="mt-1 divide-y rounded-md border">
                {g.anggota.map((a) => {
                  const wa = tautanWa(a.hp);
                  return (
                    <li key={a.ID} className="flex items-center gap-2 pr-4 hover:bg-secondary">
                      <Link
                        href={`/data/${g.tahun}/${a.ID}`}
                        className={cn(
                          "flex min-h-14 min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3"
                        )}
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{a.nama}</span>
                          <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                            {a.ket || "—"}
                          </span>
                        </span>
                        <span className="angka shrink-0 text-sm text-muted-foreground">{tampilHp(a.hp)}</span>
                      </Link>
                      {wa && (
                        <a
                          href={wa}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${a.nama}`}
                          className="tautan shrink-0 text-sm font-semibold"
                        >
                          WA
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
