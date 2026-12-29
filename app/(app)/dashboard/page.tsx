import Link from "next/link";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { dataDashboard } from "@/lib/data";
import { kesehatanDashboard } from "@/lib/kesehatan";
import { namaTampil } from "@/lib/roles";
import { Donut } from "@/components/donut-info";
import { versiNext } from "@/lib/kesehatan";

/** Palet warna donut per tahun (berputar bila tahunnya lebih banyak). */
const WARNA = [
  "#ED5D4A", "#0891B2", "#059669", "#65A30D", "#D97706",
  "#DC2626", "#DB2777", "#7C3AED", "#4F46E5", "#0D9488",
];

function warnaTahun(i: number): string {
  return WARNA[i % WARNA.length];
}

function Titik({ warna }: { warna: string }) {
  return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: warna }} />;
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
  const { ringkasan } = await dataDashboard();
  const kesehatan = await kesehatanDashboard();
  const total = ringkasan.reduce((n, x) => n + x.jumlah, 0);
  const username = namaTampil(sesi.nama, sesi.jabatan);
  const mulai = process.uptime ? Date.now() - process.uptime() * 1000 : Date.now();
  const jamMulai = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(mulai));
  const memoriMb = process.memoryUsage ? Math.round(process.memoryUsage().rss / 1024 / 1024) : 0;
  const admin = bolehTulis(sesi.peran);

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

      {/* Donut + total data — total dulu di layar kecil, donut kiri di layar lebar */}
      <div className="mt-5 grid gap-4 lg:grid-cols-5">
        {/* Total data */}
        <div className="order-1 rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:order-2 lg:col-span-2">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Total data</p>
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-primary/40" aria-hidden>
              <ellipse cx="10" cy="4.5" rx="6.5" ry="2.5" />
              <path d="M3.5 8c0 1.4 2.9 2.5 6.5 2.5S16.5 9.4 16.5 8v2.5c0 1.4-2.9 2.5-6.5 2.5S3.5 11.9 3.5 10.5V8Z" opacity=".7" />
              <path d="M3.5 13.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V16c0 1.4-2.9 2.5-6.5 2.5S3.5 17.4 3.5 16v-2.5Z" opacity=".4" />
            </svg>
          </div>
          <p className="angka mt-2 text-3xl font-bold tracking-tight">{total}</p>
          <p className="mt-1 text-xs text-muted-foreground">dari {ringkasan.length} sheet database</p>
        </div>

        {/* Donut per tahun */}
        <section className="order-2 rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:order-1 lg:col-span-3">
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
                <Donut data={ringkasan} kesehatan={kesehatan} />
                <ul className="grid w-full flex-1 grid-cols-2 gap-3 sm:grid-cols-3">
                  {ringkasan.map((x, i) => (
                    <li key={x.tahun}>
                      <Link
                        href={`/data/${x.tahun}`}
                        className="group flex flex-col gap-1.5 rounded-lg border border-border bg-card p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:border-primary/40 hover:bg-secondary/60"
                      >
                        <span className="flex items-center gap-2">
                          <Titik warna={warnaTahun(i)} />
                          <span className="angka text-xs text-muted-foreground sm:text-sm">{x.tahun}</span>
                        </span>
                        <span className="angka text-xl font-bold tracking-tight text-foreground">{x.jumlah}</span>
                        <span className="text-[11px] text-muted-foreground group-hover:text-primary">anggota</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Kesehatan + runtime — hanya admin */}
      {admin && (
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
              <KartuStatus label="Next.js" nilai={versiNext()} baik />
            </div>
          </section>
        </div>
      )}

      {/* Log terakhir — hanya admin */}
      {admin && (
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
      )}

      {/* Duplikat data — hanya admin */}
      {admin && (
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
      )}
    </div>
  );
}