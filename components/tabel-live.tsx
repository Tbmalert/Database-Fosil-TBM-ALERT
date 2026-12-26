"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { URUTAN, type Urutan } from "@/lib/urutan";
import { tampilHp } from "@/lib/hp";
import { tautanKontak } from "@/lib/tautan-kontak";
import { TombolCetak } from "@/components/tombol-cetak";
import { AksiBaris } from "@/components/aksi-baris";
import { Button } from "@/components/ui/button";
import type { Anggota } from "@/lib/schema";

/** Kolom inti: selalu tampil, juga di layar kecil. */
const KOLOM_INTI = [
  "Nama Lengkap",
  "Nama Panggilan",
  "Jenis Kelamin",
  "Divisi/Jabatan Terakhir",
  "Tanggal Lahir",
  "Nomor ALERT",
  "Nomor HP",
] as const;

/** Kolom tambahan: hanya di layar lebar (md ke atas). */
const KOLOM_TAMBAHAN = [
  "Tempat Lahir",
  "Email",
  "ID Line",
  "Instagram",
  "Alamat Asal",
  "Alamat Saat Ini",
  "Homebase coas saat ini",
  "Kesibukan Saat ini",
] as const;

const KOLOM_TABEL = [...KOLOM_INTI, ...KOLOM_TAMBAHAN] as const;

/** Kolom yang disembunyikan di layar kecil (< md) supaya tabel lega. */
const KOLOM_SEMBUNYI_HP = [...KOLOM_TAMBAHAN, "Jenis Kelamin", "Divisi/Jabatan Terakhir", "Tanggal Lahir"] as const;

type Props = {
  tahun: string;
  awal: Anggota[];
  qAwal: string;
  urutAwal: Urutan;
  bolehTulis: boolean;
};

/**
 * Tabel satu tahun dengan pencarian live (cache awal dari server,
 * query berikutnya ambil /api/data/<tahun> tanpa reload halaman).
 */
export function TabelLive({ tahun, awal, qAwal, urutAwal, bolehTulis }: Props) {
  const [q, setQ] = useState(qAwal);
  const [urut, setUrut] = useState<Urutan>(urutAwal);
  const [list, setList] = useState<Anggota[]>(awal);
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState("");
  const nomor = useRef(0);
  const cache = useRef<Map<string, Anggota[]>>(new Map([[`${qAwal}|${urutAwal}`, awal]]));

  useEffect(() => {
    const kunci = `${q}|${urut}`;
    const pas = cache.current.get(kunci);
    if (pas) {
      setList(pas);
      setGalat("");
      setLoading(false);
      return;
    }
    const no = ++nomor.current;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/data/${tahun}?q=${encodeURIComponent(q)}&urut=${urut}`
        );
        const j = await res.json().catch(() => ({}));
        if (no !== nomor.current) return;
        if (!res.ok) {
          setGalat(j.pesan || "Data gagal dimuat");
        } else {
          setGalat("");
          setList(j);
          cache.current.set(kunci, j);
        }
      } catch {
        if (no === nomor.current) setGalat("Data gagal dimuat. Coba lagi.");
      } finally {
        if (no === nomor.current) setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q, urut, tahun]);

  const tampil = list;

  const qs = new URLSearchParams();
  if (q) qs.set("q", q);
  if (urut !== "nama") qs.set("urut", urut);

  return (
    <div>
      {/* Cari + urut */}
      <div className="mt-4 flex flex-wrap gap-2 print:hidden">
        <div className="relative flex-1 min-w-[16rem]">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama…"
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          />
          {loading && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              Mencari…
            </span>
          )}
        </div>
        <select
          value={urut}
          onChange={(e) => setUrut(e.target.value as Urutan)}
          className="h-10 rounded-md border border-input bg-white px-3 text-sm"
          aria-label="Urutkan"
        >
          {URUTAN.map((u) => (
            <option key={u} value={u}>
              {u === "nama" ? "Nama A-Z" : u === "nama-turun" ? "Nama Z-A" : "ID"}
            </option>
          ))}
        </select>
        <TombolCetak />
        {bolehTulis && (
          <a href={`/api/ekspor?tahun=${tahun}`}>
            <Button variant="outline" size="sm">
              Ekspor
            </Button>
          </a>
        )}
        {bolehTulis && (
          <Link href={`/data/${tahun}/tambah`}>
            <Button size="sm">Tambah</Button>
          </Link>
        )}
      </div>

      {galat && <p className="mt-4 text-sm text-destructive">{galat}</p>}
      {tampil.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {q ? `Nama “${q}” tidak ditemukan.` : "Belum ada data di tahun ini."}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] print:border-0 print:shadow-none">
          <table className="w-full min-w-[34rem] border-collapse text-xs sm:text-sm" aria-label={`Data angkatan ${tahun}`}>
            <thead>
              <tr className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
                {KOLOM_TABEL.map((k) => (
                  <th
                    key={k}
                    className={cn(
                      "whitespace-nowrap px-2 py-2.5 font-semibold sm:px-3",
                      k === "Nama Lengkap" && "sticky left-0 z-10 bg-secondary",
                      (KOLOM_SEMBUNYI_HP as readonly string[]).includes(k) && "hidden md:table-cell"
                    )}
                  >
                    {k}
                  </th>
                ))}
                <th className="px-3 py-2.5 print:hidden" aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {tampil.map((a) => (
                <tr key={a.ID} className="hover:bg-secondary/60 print:break-inside-avoid">
                  {KOLOM_TABEL.map((k) => (
                    <td
                      key={k}
                      className={cn(
                        "truncate px-2 py-2 sm:px-3",
                        k === "Nama Lengkap"
                          ? "sticky left-0 z-10 max-w-[6rem] bg-white hover:bg-secondary/60 sm:max-w-[12rem]"
                          : k === "Divisi/Jabatan Terakhir"
                            ? "max-w-[8rem]"
                            : "max-w-[9rem]",
                        (KOLOM_SEMBUNYI_HP as readonly string[]).includes(k) && "hidden md:table-cell"
                      )}
                    >
                      {k === "Nama Lengkap" ? (
                        <Link href={`/data/${tahun}/${a.ID}`} className="font-semibold hover:text-primary">
                          {a[k] || "—"}
                        </Link>
                      ) : (
                        <span className={cn("text-muted-foreground", (k === "Nomor HP" || k === "Nomor ALERT") && "angka")}>
                          {k === "Nomor HP"
                            ? (() => {
                                const ta = tautanKontak(k, a[k]);
                                return ta ? (
                                  <a
                                    href={ta}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                                  >
                                    {tampilHp(a[k]) || "—"}
                                    <span aria-hidden className="text-[10px]">↗</span>
                                  </a>
                                ) : (
                                  tampilHp(a[k]) || "—"
                                );
                              })()
                            : (k === "Instagram" || k === "ID Line") && a[k]
                              ? (() => {
                                  const ta = tautanKontak(k, a[k]);
                                  return ta ? (
                                    <a
                                      href={ta}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                                    >
                                      {a[k]}
                                      <span aria-hidden className="text-[10px]">↗</span>
                                    </a>
                                  ) : (
                                    a[k]
                                  );
                                })()
                              : a[k] || "—"}
                        </span>
                      )}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-3 py-2 text-right print:hidden">
                    <AksiBaris tahun={tahun} a={a} bolehTulis={bolehTulis} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
