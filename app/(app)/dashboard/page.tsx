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
  const tahunTeratas = [...ringkasan].reverse().slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl">
      {/* Sapaan */}
      <div>
        <p className="text-sm text-muted-foreground">Selamat datang, {username}</p>
        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight md:text-3xl">Dashboard</h1>
      </div>

      {/* Kartu ringkasan */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">Total anggota</p>
          <p className="angka mt-1 text-3xl font-bold tracking-tight">{total}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">di seluruh tahun</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">Angkatan terbaru</p>
          <p className="angka mt-1 text-3xl font-bold tracking-tight">{tahunTerbaru || "—"}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {terbaru ? `${terbaru.jumlah} anggota` : "belum ada data"}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">Ulang tahun {namaBulan(bulan)}</p>
          <p className="angka mt-1 text-3xl font-bold tracking-tight">{ultah.length}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">dari 3 angkatan terakhir</p>
        </div>
        <Link
          href="/cari"
          className="rounded-xl border border-primary/30 bg-primary/5 p-4 transition hover:border-primary/50 hover:bg-primary/10"
        >
          <p className="text-xs font-medium text-accent-foreground">Cari cepat</p>
          <p className="mt-1 text-lg font-semibold leading-tight">Temukan anggota →</p>
          <p className="mt-0.5 text-xs text-muted-foreground">langsung saat mengetik</p>
        </Link>
      </div>

      {/* Pencarian */}
      <form className="mt-5 flex gap-2" action="/cari">
        <input
          name="q"
          placeholder="Cari nama di semua tahun…"
          className="h-11 flex-1 rounded-md border border-input bg-card px-3 text-base"
        />
        <button
          type="submit"
          className="h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          Cari
        </button>
      </form>

      <div className="mt-6 grid gap-5 lg:grid-cols-5">
        {/* Ulang tahun */}
        <section className="lg:col-span-2">
          <div className="rounded-xl border bg-card">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="text-sm font-semibold">Ulang tahun {namaBulan(bulan)}</h2>
              <span className="angka rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                {ultah.length}
              </span>
            </div>
            {ultah.length === 0 ? (
              <p className="px-4 py-6 text-sm text-muted-foreground">
                Tidak ada ulang tahun bulan ini di 3 angkatan terakhir.
              </p>
            ) : (
              <ul className="divide-y">
                {ultah.slice(0, 8).map((u, i) => (
                  <li key={`${u.tahun}-${u.ID}`}>
                    <Link
                      href={`/data/${u.tahun}/${u.ID}`}
                      className="flex min-h-12 items-center gap-3 px-4 py-2.5 hover:bg-secondary"
                    >
                      <span className="angka flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-accent-foreground">
                        {u.hari}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{u.nama}</span>
                        <span className="angka block text-xs text-muted-foreground">
                          {u.tahun} · {u.tanggal}
                        </span>
                      </span>
                      {i === 0 && (
                        <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                          Terdekat
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {ultah.length > 8 && (
              <p className="border-t px-4 py-2 text-xs text-muted-foreground angka">
                +{ultah.length - 8} lagi bulan ini
              </p>
            )}
          </div>
        </section>

        {/* Per tahun */}
        <section className="lg:col-span-3">
          <div className="rounded-xl border bg-card">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="text-sm font-semibold">Anggota per tahun</h2>
              <Link href="/data" className="tautan text-xs">
                Lihat semua
              </Link>
            </div>
            {ringkasan.length === 0 ? (
              <p className="px-4 py-6 text-sm text-muted-foreground">Belum ada sheet tahun.</p>
            ) : (
              <ul className="divide-y">
                {tahunTeratas.map((x) => {
                  const juara = x.jumlah === maks && x.jumlah > 0;
                  return (
                    <li key={x.tahun}>
                      <Link
                        href={`/data/${x.tahun}`}
                        className="flex min-h-12 items-center gap-3 px-4 py-2.5 hover:bg-secondary"
                      >
                        <span className="angka w-12 shrink-0 text-sm font-semibold">{x.tahun}</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                          <span
                            className="block h-full rounded-full bg-primary/80"
                            style={{ width: `${Math.max(4, (x.jumlah / maks) * 100)}%` }}
                          />
                        </span>
                        <span className="angka w-16 shrink-0 text-right text-sm text-muted-foreground">
                          {x.jumlah} org
                        </span>
                        {juara && (
                          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                            Terbanyak
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            {ringkasan.length > 6 && (
              <p className="border-t px-4 py-2 text-xs text-muted-foreground angka">
                +{ringkasan.length - 6} tahun lainnya
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
