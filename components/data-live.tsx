"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BuatTahun } from "@/components/buat-tahun";
import { TombolPengaturanTahun } from "@/components/tombol-pengaturan-tahun";
import { Button } from "@/components/ui/button";

type Ringkasan = { tahun: string; jumlah: number };

/**
 * Menu Data: search bar live untuk tahun (dan anggota di dalamnya),
 * hasil filter tanpa reload. Cache hasil awal dari server.
 */
export function DataLive({
  awal,
  bolehTulis: boleh,
  tersembunyi = {},
}: {
  awal: Ringkasan[];
  bolehTulis: boolean;
  /** Tahun yang disembunyikan (tetap tampil di sini diberi tanda). */
  tersembunyi?: Record<string, boolean>;
}) {
  const [q, setQ] = useState("");
  const [data, setData] = useState<Ringkasan[]>(awal);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<{ tahun: string; nama: string; id: string }[]>([]);
  const nomor = useRef(0);
  const cacheDetail = useRef(new Map<string, { tahun: string; nama: string; id: string }[]>());

  const total = useMemo(() => data.reduce((n, x) => n + x.jumlah, 0), [data]);
  const maks = useMemo(() => Math.max(1, ...data.map((x) => x.jumlah)), [data]);

  // Tahun difilter lokal (sudah ada di memori).
  const tampil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    const cocok = kata
      ? data.filter((x) => x.tahun.includes(kata) || String(x.jumlah) === kata)
      : data;
    return [...cocok].reverse();
  }, [data, q]);

  // Nama anggota dicari live lewat /api/cari (semua tahun).
  useEffect(() => {
    const kata = q.trim();
    if (kata.length < 2) {
      setDetail([]);
      setLoading(false);
      return;
    }
    const pas = cacheDetail.current.get(kata);
    if (pas) {
      setDetail(pas);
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
        const baris: { tahun: string; nama: string; id: string }[] = [];
        for (const g of j.hasil ?? []) {
          for (const a of g.anggota) {
            baris.push({ tahun: g.tahun, nama: a.nama, id: a.ID });
          }
        }
        cacheDetail.current.set(kata, baris);
        setDetail(baris);
      } catch {
        /* biarkan hasil lama */
      } finally {
        if (no === nomor.current) setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-2xl font-bold tracking-tight md:text-3xl">Data</h1>
          <p className="mt-1 text-sm text-muted-foreground angka">
            {data.length} tahun angkatan · {total} anggota
          </p>
        </div>
        {boleh && (
          <div className="flex items-center gap-2">
            <a href="/api/ekspor-semua">
              <Button variant="outline">Ekspor semua</Button>
            </a>
            <BuatTahun />
          </div>
        )}
      </div>

      {/* Search live: tahun + nama */}
      <div className="relative mt-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari tahun atau nama…"
          className="h-11 w-full rounded-md border border-input bg-card px-3 text-base"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            Mencari…
          </span>
        )}
      </div>

      {/* Hasil pencarian nama */}
      {q.trim().length >= 2 && detail.length > 0 && (
        <div className="mt-3 rounded-lg border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <p className="angka px-4 pt-3 text-xs text-muted-foreground">
            {detail.length} anggota cocok
          </p>
          <ul className="p-2">
            {detail.slice(0, 12).map((d) => (
              <li key={`${d.tahun}-${d.id}`}>
                <Link
                  href={`/data/${d.tahun}/${d.id}`}
                  className="flex items-center justify-between rounded px-2 py-2 hover:bg-secondary"
                >
                  <span className="truncate text-sm font-semibold">{d.nama}</span>
                  <span className="angka text-xs text-muted-foreground">{d.tahun}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Blok tahun */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tampil.map((x) => {
          const juara = x.jumlah === maks && x.jumlah > 0;
          return (
            <div
              key={x.tahun}
              className="group relative rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:border-primary/40 hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
            >
              <div className="flex items-start justify-between">
                <Link href={`/data/${x.tahun}`} className="angka font-headline text-2xl font-bold tracking-tight">
                  {x.tahun}
                  {tersembunyi[x.tahun] && (
                    <span className="ml-2 rounded bg-secondary px-1.5 py-0.5 align-middle text-[10px] font-semibold text-muted-foreground">
                      tersembunyi
                    </span>
                  )}
                </Link>
                <div className="flex items-center gap-1">
                  {juara && (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-primary">
                      Terbanyak
                    </span>
                  )}
                  <TombolPengaturanTahun
                    tahun={x.tahun}
                    tersembunyi={Boolean(tersembunyi[x.tahun])}
                    bolehTulis={boleh}
                  />
                </div>
              </div>
              <Link href={`/data/${x.tahun}`}>
                <p className="angka mt-2 text-3xl font-bold tracking-tight text-primary">{x.jumlah}</p>
                <p className="mt-1 text-xs text-muted-foreground">anggota terdaftar</p>
                <p className="mt-3 text-sm font-semibold text-primary opacity-0 transition group-hover:opacity-100">
                  Buka tabel data →
                </p>
              </Link>
            </div>
          );
        })}
      </div>
      {tampil.length === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">Tidak ada tahun yang cocok.</p>
      )}
    </div>
  );
}
