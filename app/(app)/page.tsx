import Link from "next/link";
import { dataDashboard } from "@/lib/data";
import { bulanSekarangJakarta, namaBulan } from "@/lib/tanggal";

export default async function Dashboard() {
  const bulan = bulanSekarangJakarta();
  const { ringkasan, ultah } = await dataDashboard(bulan);
  const total = ringkasan.reduce((n, x) => n + x.jumlah, 0);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground angka">
        {total} anggota · {ringkasan.length} tahun
      </p>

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

      <section className="mt-7">
        <h2 className="text-sm font-semibold">Ulang tahun {namaBulan(bulan)}</h2>
        {ultah.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Tidak ada ulang tahun bulan ini.</p>
        ) : (
          <ul className="mt-2 divide-y rounded-md border">
            {ultah.map((u) => (
              <li key={`${u.tahun}-${u.ID}`}>
                <Link
                  href={`/data/${u.tahun}/${u.ID}`}
                  className="flex min-h-12 items-center justify-between gap-3 px-4 py-2.5 hover:bg-secondary"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{u.nama}</span>
                    <span className="angka mt-0.5 block text-sm text-muted-foreground">
                      {u.tahun} · {u.tanggal}
                    </span>
                  </span>
                  <span className="angka shrink-0 text-sm font-semibold">{u.hari}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-7">
        <h2 className="text-sm font-semibold">Per tahun</h2>
        <ul className="mt-2 divide-y rounded-md border">
          {ringkasan.map((x) => (
            <li key={x.tahun}>
              <Link
                href={`/data/${x.tahun}`}
                className="flex min-h-12 items-center justify-between px-4 hover:bg-secondary"
              >
                <span className="angka font-semibold">{x.tahun}</span>
                <span className="angka text-sm text-muted-foreground">{x.jumlah} orang</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
