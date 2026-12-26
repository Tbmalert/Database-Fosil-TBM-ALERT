import Link from "next/link";
import { wajibSesi } from "@/lib/auth";
import { dataDashboard } from "@/lib/data";
import { bulanSekarangJakarta, namaBulan } from "@/lib/tanggal";

export default async function Dashboard() {
  const sesi = await wajibSesi();
  const bulan = bulanSekarangJakarta();
  const { ringkasan, ultah } = await dataDashboard(bulan);
  const total = ringkasan.reduce((n, x) => n + x.jumlah, 0);
  const maks = Math.max(1, ...ringkasan.map((x) => x.jumlah));
  const username = sesi.email.split("@")[0];
  const tahunTerbaru = ringkasan.length ? ringkasan[ringkasan.length - 1].tahun : "";
  const terbaru = ringkasan.find((x) => x.tahun === tahunTerbaru);
  const tahunTeratas = [...ringkasan].reverse().slice(0, 8);
  const persenUltah = total > 0 ? Math.round((ultah.length / total) * 1000) / 10 : 0;

  return (
    <div className="mx-auto max-w-6xl">
      {/* Header + aksi */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Selamat datang, {username}</p>
          <h1 className="font-headline mt-0.5 text-2xl font-bold tracking-tight md:text-3xl">
            Dashboard
          </h1>
        </div>
        <Link
          href="/cari"
          className="rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
        >
          Cari anggota
        </Link>
      </div>

      {/* KPI cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Total anggota</p>
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-primary/40" aria-hidden>
              <ellipse cx="10" cy="4.5" rx="6.5" ry="2.5" />
              <path d="M3.5 8c0 1.4 2.9 2.5 6.5 2.5S16.5 9.4 16.5 8v2.5c0 1.4-2.9 2.5-6.5 2.5S3.5 11.9 3.5 10.5V8Z" opacity=".7" />
              <path d="M3.5 13.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V16c0 1.4-2.9 2.5-6.5 2.5S3.5 17.4 3.5 16v-2.5Z" opacity=".4" />
            </svg>
          </div>
          <p className="angka mt-2 text-3xl font-bold tracking-tight">{total}</p>
          <p className="mt-1 text-xs text-muted-foreground">di {ringkasan.length} tahun angkatan</p>
        </div>
        <div className="rounded-lg border border-border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Angkatan terbaru</p>
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-primary/40" aria-hidden>
              <path fillRule="evenodd" d="M10 1.5 2.5 5v5c0 4.2 3.2 7.6 7.5 8.5 4.3-.9 7.5-4.3 7.5-8.5V5L10 1.5Z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="angka mt-2 text-3xl font-bold tracking-tight">{tahunTerbaru || "—"}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {terbaru ? `${terbaru.jumlah} anggota terdaftar` : "belum ada data"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Ulang tahun {namaBulan(bulan)}</p>
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-primary/40" aria-hidden>
              <path d="M5 2.5a1 1 0 0 1 1 1v1.09A6 6 0 0 1 10.41 2.5H5Zm10 0a1 1 0 0 0-1 1v1.09A6 6 0 0 0 9.59 2.5H15Z" opacity=".5" />
              <path d="M4 6.5h12a2 2 0 0 1 2 2v.5H2v-.5a2 2 0 0 1 2-2Zm-2 4.5h16v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4Z" />
            </svg>
          </div>
          <p className="angka mt-2 text-3xl font-bold tracking-tight">{ultah.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">dari 3 angkatan terakhir</p>
        </div>
        <div className="rounded-lg border border-border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Cepat</p>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-primary/40" aria-hidden>
              <circle cx="9" cy="9" r="5.5" />
              <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="mt-2 text-lg font-bold leading-tight">Temukan anggota →</p>
          <p className="mt-1 text-xs text-muted-foreground">pencarian langsung di semua tahun</p>
          <Link href="/cari" className="tautan mt-2 inline-block text-sm font-semibold">
            Buka pencarian
          </Link>
        </div>
      </div>

      {/* Chart + ulang tahun */}
      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        {/* Bar chart per tahun */}
        <section className="rounded-lg border border-border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-base font-semibold">Anggota per tahun</h2>
            <Link href="/data" className="tautan text-xs">
              Lihat semua
            </Link>
          </div>
          {ringkasan.length === 0 ? (
            <p className="py-8 text-sm text-muted-foreground">Belum ada sheet tahun.</p>
          ) : (
            <div className="mt-4 flex h-44 items-end gap-2">
              {tahunTeratas.map((x) => (
                <Link
                  key={x.tahun}
                  href={`/data/${x.tahun}`}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                  title={`${x.tahun}: ${x.jumlah} anggota`}
                >
                  <span className="angka text-[10px] font-semibold text-muted-foreground opacity-0 transition group-hover:opacity-100">
                    {x.jumlah}
                  </span>
                  <span
                    className="w-full rounded-t bg-primary/85 transition group-hover:bg-primary"
                    style={{ height: `${Math.max(4, (x.jumlah / maks) * 100)}%` }}
                  />
                  <span className="angka text-[10px] text-muted-foreground">{x.tahun}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Ulang tahun */}
        <section className="rounded-lg border border-border bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-2">
          <div className="flex items-center justify-between border-b px-5 py-3.5">
            <h2 className="font-headline text-sm font-semibold">Ulang tahun {namaBulan(bulan)}</h2>
            <span className="angka rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-primary">
              {ultah.length}
            </span>
          </div>
          {ultah.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted-foreground">
              Tidak ada ulang tahun bulan ini di 3 angkatan terakhir.
            </p>
          ) : (
            <ul className="divide-y">
              {ultah.slice(0, 6).map((u, i) => (
                <li key={`${u.tahun}-${u.ID}`}>
                  <Link
                    href={`/data/${u.tahun}/${u.ID}`}
                    className="flex min-h-12 items-center gap-3 px-5 py-2.5 hover:bg-secondary"
                  >
                    <span className="angka flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-primary">
                      {u.hari}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{u.nama}</span>
                      <span className="angka block text-xs text-muted-foreground">
                        {u.tahun} · {u.tanggal}
                      </span>
                    </span>
                    {i === 0 && (
                      <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-primary">
                        Terdekat
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {ultah.length > 6 && (
            <p className="border-t px-5 py-2 text-xs text-muted-foreground angka">
              +{ultah.length - 6} lagi bulan ini ({persenUltah}% anggota)
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
