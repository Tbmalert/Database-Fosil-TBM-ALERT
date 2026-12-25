import Link from "next/link";
import { ringkasanTahun } from "@/lib/data";

export default async function Dashboard() {
  const r = await ringkasanTahun();
  const total = r.reduce((n, x) => n + x.jumlah, 0);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground angka">
        {total} anggota · {r.length} tahun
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

      <h2 className="mt-6 text-sm font-semibold">Per tahun</h2>
      <ul className="mt-2 divide-y rounded-md border">
        {r.map((x) => (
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
    </div>
  );
}
