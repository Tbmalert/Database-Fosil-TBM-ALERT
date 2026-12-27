import Link from "next/link";
import { wajibSesi } from "@/lib/auth";
import { dataDashboard } from "@/lib/data";
import { bulanSekarangJakarta, namaBulan } from "@/lib/tanggal";
import { kesehatanDashboard } from "@/lib/kesehatan";

/** Palet warna donut per tahun (berputar bila tahunnya lebih banyak). */
const WARNA = [
  "#ED5D4A", "#0891B2", "#059669", "#65A30D", "#D97706",
  "#DC2626", "#DB2777", "#7C3AED", "#4F46E5", "#0D9488",
];

function warnaTahun(i: number): string {
  return WARNA[i % WARNA.length];
}

/** Donut chart SVG murni (tanpa library): stroke-dasharray per segmen. */
function Donut({ data }: { data: { tahun: string; jumlah: number }[] }) {
  const total = data.reduce((n, x) => n + x.jumlah, 0);
  const R = 15.9155; // keliling lingkaran r=50 → 100
  let offset = 25; // mulai dari atas
  return (
    <div className="relative h-40 w-40 shrink-0 sm:h-48 sm:w-48">
      <svg viewBox="0 0 42 42" className="h-full w-full -rotate-0">
        <circle cx="21" cy="21" r={R} fill="none" stroke="#F4F4F5" strokeWidth="6" />
        {total > 0 &&
          data.map((x, i) => {
            const p = (x.jumlah / total) * 100;
            const el = (
              <circle
                key={x.tahun}
                cx="21"
                cy="21"
                r={R}
                fill="none"
                stroke={warnaTahun(i)}
                strokeWidth="6"
                strokeDasharray={`${p} ${100 - p}`}
                strokeDashoffset={offset}
              />
            );
            offset -= p;
            return el;
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="angka text-2xl font-bold tracking-tight">{total}</span>
        <span className="text-xs text-muted-foreground">anggota</span>
      </div>
    </div>
  );
}

function Titik({ warna }: { warna: string }) {
  return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: warna }} />;
}

/** Bar chart vertikal SVG murni: pertumbuhan anggota per tahun (urut waktu). */
function GrafikTahun({ data }: { data: { tahun: string; jumlah: number }[] }) {
  if (data.length === 0) return null;
  const maks = Math.max(...data.map((x) => x.jumlah), 1);
  const T = 120; // tinggi plot px
  return (
    <div className="mt-4">
      <div className="flex items-end gap-1.5" style={{ height: T + 4 }}>
        {data.map((x, i) => (
          <Link
            key={x.tahun}
            href={`/data/${x.tahun}`}
            title={`${x.tahun}: ${x.jumlah} anggota`}
            className="group flex flex-1 flex-col items-center justify-end gap-1"
          >
            <span className="angka text-[10px] font-semibold text-muted-foreground opacity-0 transition group-hover:opacity-100">
              {x.jumlah}
            </span>
            <span
              className="w-full rounded-t-sm transition group-hover:opacity-80"
              style={{
                height: `${Math.max((x.jumlah / maks) * T, 2)}px`,
                backgroundColor: warnaTahun(i),
              }}
            />
          </Link>
        ))}
      </div>
      <div className="mt-1 flex gap-1.5">
        {data.map((x) => (
          <span key={x.tahun} className="angka flex-1 text-center text-[9px] text-muted-foreground">
            {x.tahun.slice(2)}
          </span>
        ))}
      </div>
    </div>
  );
}

function KartuStatus({ label, nilai, baik }: { label: string; nilai: string; baik: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-md bg-secondary px-3 py-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`angka text-xs font-semibold ${baik ? "text-emerald-600" : "text-destructive"}`}>
        {nilai}
      </span>
    </div>
  );
}

export default async function Dashboard() {
  const sesi = await wajibSesi();
  const bulan = bulanSekarangJakarta();
  const { ringkasan, ultah } = await dataDashboard(bulan);
  const kesehatan = await kesehatanDashboard();
  const total = ringkasan.reduce((n, x) => n + x.jumlah, 0);
  const username = sesi.email.split("@")[0];
  const mulai = process.uptime ? Date.now() - process.uptime() * 1000 : Date.now();
  const jamMulai = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(mulai));
  const memoriMb = process.memoryUsage ? Math.round(process.memoryUsage().rss / 1024 / 1024) : 0;

  return (
    <div className="mx-auto max-w-6xl">
      {/* Hero ala landing page: foto latar + overlay + sapaan */}
      <section className="relative overflow-hidden rounded-xl border border-border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/landing-hero.jpg"
          alt="Anggota TBM ALERT berlatih evakuasi korban dengan tandu"
          className="absolute inset-0 h-full w-full object-cover contrast-110 grayscale"
        />
        <div className="absolute inset-0 bg-black/70" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 85% 10%, rgba(237,93,74,0.45), transparent 45%), radial-gradient(circle at 10% 95%, rgba(237,93,74,0.30), transparent 40%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "repeating-linear-gradient(135deg, transparent 0 38px, rgba(237,93,74,0.08) 38px 39px)",
          }}
        />
        <div className="relative flex flex-col gap-1 p-6 md:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">TBM ALERT FKIK UMY</p>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-white md:text-3xl">
            Selamat datang, {username}
          </h1>
          <p className="text-sm text-white/70">Pusat data dan arsip TBM ALERT FKIK UMY</p>
        </div>
      </section>

      {/* Aksi cepat */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link
          href="/cari"
          className="rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ED5D4A]"
        >
          Cari anggota
        </Link>
        <span className="text-sm text-muted-foreground">
          {total} anggota terdata di {ringkasan.length} angkatan
        </span>
      </div>

      {/* KPI cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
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
        <div className="rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Angkatan terbaru</p>
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-primary/40" aria-hidden>
              <path fillRule="evenodd" d="M10 1.5 2.5 5v5c0 4.2 3.2 7.6 7.5 8.5 4.3-.9 7.5-4.3 7.5-8.5V5L10 1.5Z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="angka mt-2 text-3xl font-bold tracking-tight">
            {ringkasan.length ? ringkasan[ringkasan.length - 1].tahun : "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {ringkasan.length ? `${ringkasan[ringkasan.length - 1].jumlah} anggota terdaftar` : "belum ada data"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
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
      </div>

      {/* Donut + ulang tahun */}
      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        {/* Donut per tahun */}
        <section className="rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-base font-semibold">Komposisi anggota per tahun</h2>
            <Link href="/data" className="tautan text-xs">
              Lihat semua
            </Link>
          </div>
          {ringkasan.length === 0 ? (
            <p className="py-8 text-sm text-muted-foreground">Belum ada sheet tahun.</p>
          ) : (
            <div className="mt-4">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
                <Donut data={ringkasan} />
                <ul className="grid w-full flex-1 grid-cols-2 gap-x-3 gap-y-1.5 text-sm sm:grid-cols-3">
                  {ringkasan.map((x, i) => (
                    <li key={x.tahun}>
                      <Link
                        href={`/data/${x.tahun}`}
                        className="flex items-center gap-2 rounded px-1 py-0.5 hover:bg-secondary"
                      >
                        <Titik warna={warnaTahun(i)} />
                        <span className="angka text-xs text-muted-foreground sm:text-sm">{x.tahun}</span>
                        <span className="angka ml-auto text-xs font-semibold sm:text-sm">{x.jumlah}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <GrafikTahun data={ringkasan} />
            </div>
          )}
        </section>

        {/* Ulang tahun */}
        <section className="rounded-lg border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-2">
          <div className="flex items-center justify-between px-5 py-3.5">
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
            <ul>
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
            <p className="px-5 py-2 text-xs text-muted-foreground angka">
              +{ultah.length - 6} lagi bulan ini
            </p>
          )}
        </section>
      </div>

      {/* Kesehatan + runtime */}
      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <section className="rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-3">
          <h2 className="font-headline text-base font-semibold">Kesehatan database</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <KartuStatus label="Google Sheets" nilai={kesehatan.sheets} baik={kesehatan.sheets === "terhubung"} />
            <KartuStatus label="Sheet tahun" nilai={`${kesehatan.jumlahTahun} sheet`} baik={kesehatan.jumlahTahun > 0} />
            <KartuStatus label="Total baris" nilai={`${total}`} baik />
            <KartuStatus label="Sheet rusak" nilai={`${kesehatan.sheetRusak}`} baik={kesehatan.sheetRusak === 0} />
            <KartuStatus label="Data terhapus" nilai={`${kesehatan.terhapus}`} baik />
            <KartuStatus label="Log tercatat" nilai={`${kesehatan.log}`} baik />
          </div>
          {kesehatan.pesan && (
            <p className="mt-3 text-xs text-destructive">{kesehatan.pesan}</p>
          )}
        </section>

        <section className="rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-2">
          <h2 className="font-headline text-base font-semibold">Runtime</h2>
          <div className="mt-3 grid gap-2">
            <KartuStatus label="Status server" nilai="berjalan" baik />
            <KartuStatus label="Mulai" nilai={`${jamMulai} WIB`} baik />
            <KartuStatus label="Uptime" nilai={kesehatan.uptime} baik />
            <KartuStatus label="Memori" nilai={`${memoriMb} MB`} baik={memoriMb < 1024} />
            <KartuStatus label="Node.js" nilai={kesehatan.node} baik />
            <KartuStatus label="Next.js" nilai="15.5.6" baik />
          </div>
        </section>
      </div>

      {/* Log terbaru */}
      <section className="mt-4 rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-base font-semibold">Aktivitas terakhir</h2>
          <Link href="/log" className="tautan text-xs">
            Lihat semua
          </Link>
        </div>
        {kesehatan.logTerbaru.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Belum ada aktivitas tercatat.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {kesehatan.logTerbaru.map((l, i) => (
              <li key={`${l.waktu}-${i}`} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">
                  <span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                    {l.aksi}
                  </span>{" "}
                  {l.keterangan || l.oleh}
                </span>
                <span className="angka shrink-0 text-xs text-muted-foreground">{l.waktu}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Duplikat data */}
      <section className="mt-4 rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-base font-semibold">Deteksi duplikat</h2>
          <span className="angka text-xs text-muted-foreground">
            {kesehatan.duplikat.length} temuan
          </span>
        </div>
        {kesehatan.duplikat.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Tidak ada nama atau nomor alert yang dobel.
          </p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {kesehatan.duplikat.slice(0, 8).map((d) => (
              <li key={`${d.jenis}-${d.nilai}`} className="text-sm">
                <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-xs font-semibold text-destructive">
                  {d.jenis}
                </span>{" "}
                <span className="font-semibold">{d.nilai}</span>{" "}
                <span className="angka text-xs text-muted-foreground">
                  · {d.lokasi.join(", ")}
                </span>
              </li>
            ))}
            {kesehatan.duplikat.length > 8 && (
              <li className="text-xs text-muted-foreground">
                +{kesehatan.duplikat.length - 8} lainnya
              </li>
            )}
          </ul>
        )}
      </section>
    </div>
  );
}