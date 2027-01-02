"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { URUTAN, type Urutan } from "@/lib/urutan";
import { tampilHp } from "@/lib/hp";
import { tautanKontak } from "@/lib/tautan-kontak";
import { AksiBaris } from "@/components/aksi-baris";
import { TombolPengaturanTahun } from "@/components/tombol-pengaturan-tahun";
import { PemilihTahun } from "@/components/pemilih-tahun";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import type { Anggota, Kolom } from "@/lib/schema";
import { Printer, Download, Plus, IdCard, Settings, RotateCcw, Users } from "lucide-react";

/**
 * Portal cetak daftar: kop hitam (logo + judul), watermark, tabel anggota,
 * dan kop bawah — layout sama seperti cetak detail per nama.
 * Dipasang ke body via portal; hanya tampil saat print (class print-daftar).
 */
function PortalCetakDaftar({ tahun, jumlah, baris }: { tahun: string; jumlah: number; baris: Anggota[] }) {
  const [terpasang, setTerpasang] = useState(false);
  useEffect(() => setTerpasang(true), []);
  if (!terpasang) return null;
  return createPortal(
    <div id="cetak-daftar-portal">
      <div id="cetak-daftar">
        <div className="kop-cetak">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tbm-96.png" alt="Logo TBM ALERT" className="kop-logo" />
          <div>
            <p className="kop-judul">DATABASE FOSIL TBM ALERT</p>
            <p className="kop-sub">FKIK UMY · Daftar anggota angkatan {tahun} · {jumlah} orang</p>
          </div>
        </div>
        <div className="watermark" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tbm.png" alt="" className="watermark-logo" />
        </div>
        <table className="tabel-data tabel-daftar">
          <thead>
            <tr>
              <th className="th-daftar">No</th>
              <th className="th-daftar">Nama Lengkap</th>
              <th className="th-daftar">Divisi/Jabatan Terakhir</th>
              <th className="th-daftar">Nomor ALERT</th>
              <th className="th-daftar">Nomor HP</th>
            </tr>
          </thead>
          <tbody>
            {baris.map((a, i) => (
              <tr key={a.ID}>
                <td className="td-angka">{i + 1}</td>
                <td>{a["Nama Lengkap"]}</td>
                <td>{a["Divisi/Jabatan Terakhir"] || "—"}</td>
                <td className="td-angka">{a["Nomor ALERT"] || "—"}</td>
                <td className="td-angka">{a["Nomor HP"] || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="kop-bawah">
          <p>Cetak dari Database Fosil TBM ALERT · FKIK UMY</p>
        </div>
      </div>
    </div>,
    document.body
  );
}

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

/**
 * Pengurus inti yang selalu ditaruh di atas tabel: Bos, Wabos 1/2,
 * dan Koordinator Fosil (korsil). Cocokkan pola bebas dari isi
 * kolom "Divisi/Jabatan Terakhir" (varian lama: "Bos/PH", "BOS/PH", dst.).
 */
const INTI: { label: string; cocok: (d: string) => boolean }[] = [
  { label: "Bos", cocok: (d) => /^bos\b/i.test(d) },
  { label: "Wabos 1", cocok: (d) => /wabos\s*1|wakil bos 1/i.test(d) },
  { label: "Wabos 2", cocok: (d) => /wabos\s*2/i.test(d) },
  { label: "Koordinator Fosil", cocok: (d) => /koor\w*\s*fosil|korsil/i.test(d) },
];

function pengurusInti(list: Anggota[]) {
  return INTI.map(({ label, cocok }) => ({
    label,
    anggota: list.filter((a) => cocok(a["Divisi/Jabatan Terakhir"] || "")),
  })).filter((g) => g.anggota.length > 0);
}

type Props = {
  tahun: string;
  awal: Anggota[];
  qAwal: string;
  urutAwal: Urutan;
  bolehTulis: boolean;
  /** Tahun disembunyikan dari daftar (untuk dialog pengaturan). */
  tersembunyi?: boolean;
  /** Nama koordinator fosil dari kop atas sheet (bukan baris data). */
  korsil?: string;
  /** Daftar tahun untuk dropdown pemilih angkatan. */
  tahunList?: string[];
};

/**
 * Tabel satu tahun dengan pencarian live (cache awal dari server,
 * query berikutnya ambil /api/data/<tahun> tanpa reload halaman).
 */
export function TabelLive({ tahun, awal, qAwal, urutAwal, bolehTulis, tersembunyi = false, korsil = "", tahunList = [] }: Props) {
  const toast = useToast();
  const inputCari = useRef<HTMLInputElement>(null);

  // Cetak daftar: tambah kop + watermark lewat class di body.
  function cetakDaftar() {
    document.body.classList.add("print-daftar");
    window.print();
    document.body.classList.remove("print-daftar");
  }

  // Shortcut: "/" atau Ctrl/Cmd+K fokus ke kotak cari.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const mengetik =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.key === "/" && !mengetik) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        inputCari.current?.focus();
        inputCari.current?.select();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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

  const [terpilih, setTerpilih] = useState<Set<string>>(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);

  function togglePilih(id: string) {
    setTerpilih((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  /** Kosongkan cache supaya data terhapus tidak tampil lagi dari cache. */
  function setCacheBersih() {
    cache.current.clear();
    setLoading(true);
    const no = ++nomor.current;
    fetch(`/api/data/${tahun}?q=&urut=nama`)
      .then((r) => r.json())
      .then((j) => {
        if (no === nomor.current) {
          setList(j);
          cache.current.set(`|nama`, j);
        }
      })
      .finally(() => {
        if (no === nomor.current) setLoading(false);
      });
  }

  const [jk, setJk] = useState("");
  const [divisi, setDivisi] = useState("");
  const [kolomUrut, setKolomUrut] = useState<Kolom | null>(null);
  const [naik, setNaik] = useState(true);
  const qsEkspor = new URLSearchParams({ tahun, q, jk, divisi });

  // Pilihan divisi unik dari data yang sudah dimuat.
  const daftarDivisi = useMemo(
    () => [...new Set(list.map((a) => a["Divisi/Jabatan Terakhir"]).filter(Boolean))].sort(),
    [list]
  );

  const tampil = useMemo(() => {
    const saring = list.filter(
      (a) =>
        (!jk || a["Jenis Kelamin"] === jk) &&
        (!divisi || a["Divisi/Jabatan Terakhir"] === divisi)
    );
    if (!kolomUrut) return saring;
    const arah = naik ? 1 : -1;
    return [...saring].sort((x, y) =>
      String(x[kolomUrut]).localeCompare(String(y[kolomUrut]), "id", { numeric: true }) * arah
    );
  }, [list, jk, divisi, kolomUrut, naik]);

  function klikKolom(k: Kolom) {
    if (kolomUrut === k) setNaik((v) => !v);
    else {
      setKolomUrut(k);
      setNaik(true);
    }
  }

  const qs = new URLSearchParams();
  if (q) qs.set("q", q);
  if (urut !== "nama") qs.set("urut", urut);

  return (
    <div>
      <PortalCetakDaftar tahun={tahun} jumlah={tampil.length} baris={tampil} />
      {/* Baris 1: cari + pilih tahun + tambah */}
      <div className="mt-4 flex flex-wrap items-center gap-2 print:hidden">
        <div className="relative min-w-0 flex-1">
          <input
            ref={inputCari}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama… ( / )"
            className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
          />
          {loading && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              Mencari…
            </span>
          )}
        </div>
        {tahunList.length > 0 && <PemilihTahun tahunList={tahunList} tahun={tahun} />}
        {bolehTulis && (
          <Link href={`/data/${tahun}/tambah`}>
            <Button size="sm" className="h-10 gap-1.5">
              <Plus className="h-4 w-4" />
              Tambah
            </Button>
          </Link>
        )}
      </div>

      {/* Baris 2: filter + aksi */}
      <div className="mt-2 flex flex-wrap items-center gap-2 print:hidden">
        <div className="grid flex-1 grid-cols-3 gap-2">
          <select
            value={urut}
            onChange={(e) => setUrut(e.target.value as Urutan)}
            className="h-9 min-w-0 rounded-md border border-input bg-card px-2 text-sm text-muted-foreground"
            aria-label="Urutkan"
          >
            {URUTAN.map((u) => (
              <option key={u} value={u}>
                {u === "nama" ? "Urutkan" : u === "nama-turun" ? "Nama Z-A" : "ID"}
              </option>
            ))}
          </select>
          <select
            value={jk}
            onChange={(e) => setJk(e.target.value)}
            className="h-9 min-w-0 rounded-md border border-input bg-card px-2 text-sm text-muted-foreground"
            aria-label="Filter jenis kelamin"
          >
            <option value="">L/P</option>
            <option value="Laki Laki">Laki Laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
          <select
            value={divisi}
            onChange={(e) => setDivisi(e.target.value)}
            className="h-9 min-w-0 rounded-md border border-input bg-card px-2 text-sm text-muted-foreground"
            aria-label="Filter divisi"
          >
            <option value="">Divisi</option>
            {daftarDivisi.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        {(jk || divisi) && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9 gap-1.5 text-muted-foreground"
            onClick={() => {
              setJk("");
              setDivisi("");
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </div>

      {/* Baris 3: tombol aksi */}
      <div className="mt-2 flex flex-wrap gap-2 print:hidden">
        <Button variant="outline" size="sm" className="h-9 flex-1 gap-1.5" onClick={cetakDaftar}>
          <Printer className="h-4 w-4" />
          Cetak
        </Button>
        <a href={`/api/kartu?tahun=${tahun}`} target="_blank" rel="noopener noreferrer" className="flex-1">
          <Button variant="outline" size="sm" className="h-9 w-full gap-1.5">
            <IdCard className="h-4 w-4" />
            QR
          </Button>
        </a>
        {bolehTulis && (
          <a href={`/api/ekspor?${qsEkspor.toString()}`} className="flex-1">
            <Button variant="outline" size="sm" className="h-9 w-full gap-1.5">
              <Download className="h-4 w-4" />
              Ekspor
            </Button>
          </a>
        )}
        <div className="flex-1">
          <TombolPengaturanTahun
            tahun={tahun}
            tersembunyi={tersembunyi}
            bolehTulis={bolehTulis}
            mode="tombol"
          />
        </div>
      </div>

      {/* Aksi massal */}
      {bolehTulis && terpilih.size > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 print:hidden">
          <span className="text-sm font-semibold">{terpilih.size} dipilih</span>
          <Button
            variant="destructive"
            size="sm"
            disabled={bulkLoading}
            onClick={async () => {
              if (!confirm(`Hapus ${terpilih.size} data terpilih? Bisa dipulihkan dari Terhapus.`)) return;
              setBulkLoading(true);
              try {
                const res = await fetch(`/api/data/${tahun}/bulk`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ ids: [...terpilih] }),
                });
                const j = await res.json().catch(() => ({}));
                if (res.ok) {
                  setTerpilih(new Set());
                  setCacheBersih();
                  toast(`${j.berhasil ?? terpilih.size} data dihapus. Bisa dipulihkan dari Terhapus.`);
                } else {
                  toast(j.pesan || "Gagal menghapus", "galat");
                }
              } finally {
                setBulkLoading(false);
              }
            }}
          >
            {bulkLoading ? "Menghapus…" : "Hapus terpilih"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setTerpilih(new Set())}>
            Batal
          </Button>
        </div>
      )}

      {galat && (
        <div className="mt-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
          <span className="text-sm text-destructive">{galat}</span>
          <button
            type="button"
            className="ml-auto text-xs font-semibold text-destructive underline"
            onClick={() => setQ((v) => v)}
          >
            Coba lagi
          </button>
        </div>
      )}
      {(pengurusInti(awal).length > 0 || korsil) && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4 print:hidden">
          {pengurusInti(awal).map((g) => (
            <div key={g.label} className="rounded-lg border border-border bg-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{g.label}</p>
              <ul className="mt-1.5 space-y-1">
                {g.anggota.map((a) => (
                  <li key={a.ID}>
                    <Link
                      href={`/data/${tahun}/${a.ID}`}
                      className="block truncate rounded px-1 py-0.5 text-sm font-medium hover:bg-secondary hover:text-primary"
                    >
                      {a["Nama Lengkap"]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {korsil && (
            <div className="rounded-lg border border-border bg-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Koordinator Fosil</p>
              <ul className="mt-1.5 space-y-1">
                <li>
                  <span className="block truncate rounded px-1 py-0.5 text-sm font-medium">{korsil}</span>
                </li>
              </ul>
            </div>
          )}
        </div>
      )}
      {tampil.length === 0 ? (
        q ? (
          <p className="mt-4 text-sm text-muted-foreground">Nama “{q}” tidak ditemukan.</p>
        ) : (
          <div className="mt-4 rounded-md border border-dashed border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">Belum ada data di angkatan {tahun}.</p>
            {bolehTulis && (
              <Link href={`/data/${tahun}/tambah`} className="tautan mt-2 inline-block text-sm font-semibold">
                Tambah anggota pertama
              </Link>
            )}
          </div>
        )
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] print:border-0 print:shadow-none">
          <table className="w-full min-w-[34rem] border-collapse text-xs sm:text-sm" aria-label={`Data angkatan ${tahun}`}>
            <thead>
              <tr className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
                {bolehTulis && (
                  <th className="w-8 px-2 py-2.5 print:hidden">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua"
                      checked={terpilih.size > 0 && terpilih.size === tampil.length}
                      onChange={(e) =>
                        setTerpilih(e.target.checked ? new Set(tampil.map((a) => a.ID)) : new Set())
                      }
                    />
                  </th>
                )}
                {KOLOM_TABEL.map((k) => (
                  <th
                    key={k}
                    className={cn(
                      "whitespace-nowrap px-2 py-2.5 font-semibold sm:px-3",
                      k === "Nama Lengkap" && "sticky left-0 z-10 bg-secondary",
                      (KOLOM_SEMBUNYI_HP as readonly string[]).includes(k) && "hidden md:table-cell"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => klikKolom(k as Kolom)}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      title={`Urutkan ${k}`}
                    >
                      {k}
                      {kolomUrut === k && (
                        <span aria-hidden className="text-[10px]">
                          {naik ? "▲" : "▼"}
                        </span>
                      )}
                    </button>
                  </th>
                ))}
                <th className="px-3 py-2.5 print:hidden" aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {tampil.map((a) => (
                <tr key={a.ID} className="hover:bg-secondary/60 print:break-inside-avoid">
                  {bolehTulis && (
                    <td className="px-2 py-2 print:hidden">
                      <input
                        type="checkbox"
                        aria-label={`Pilih ${a["Nama Lengkap"]}`}
                        checked={terpilih.has(a.ID)}
                        onChange={() => togglePilih(a.ID)}
                      />
                    </td>
                  )}
                  {KOLOM_TABEL.map((k) => (
                    <td
                      key={k}
                      className={cn(
                        "truncate px-2 py-2 sm:px-3",
                        k === "Nama Lengkap"
                          ? "sticky left-0 z-10 max-w-[8rem] bg-card hover:bg-secondary/60 sm:max-w-[14rem]"
                          : k === "Divisi/Jabatan Terakhir"
                            ? "max-w-[8rem]"
                            : "max-w-[9rem]",
                        (KOLOM_SEMBUNYI_HP as readonly string[]).includes(k) && "hidden md:table-cell"
                      )}
                    >
                      {k === "Nama Lengkap" ? (
                        <Link
                          href={`/data/${tahun}/${a.ID}`}
                          className="inline-block max-w-full truncate rounded border border-border bg-secondary/50 px-2 py-1 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:bg-secondary hover:text-primary"
                        >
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
                                    className="inline-flex items-center gap-1 hover:underline"
                                  >
                                    {tampilHp(a[k]) || "—"}
                                    <span aria-hidden className="text-[10px] print:hidden">↗</span>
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
                                      className="inline-flex items-center gap-1 hover:underline"
                                    >
                                      {a[k]}
                                      <span aria-hidden className="text-[10px] print:hidden">↗</span>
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
