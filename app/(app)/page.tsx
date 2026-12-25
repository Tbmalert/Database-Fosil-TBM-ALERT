import Link from "next/link";
import { ringkasanTahun } from "@/lib/data";

export default async function Dashboard() {
  const r = await ringkasanTahun();
  const total = r.reduce((n, x) => n + x.jumlah, 0);

  return (
    <div>
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total data</p>
          <p className="mt-1 text-2xl font-semibold">{total}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Jumlah tahun</p>
          <p className="mt-1 text-2xl font-semibold">{r.length}</p>
        </div>
      </div>

      <h2 className="mt-6 text-sm font-semibold">Per tahun</h2>
      <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {r.map((x) => (
          <li key={x.tahun}>
            <Link
              href={`/data/${x.tahun}`}
              className="flex min-h-14 items-center justify-between rounded-lg border bg-card px-3 hover:bg-secondary"
            >
              <span className="font-medium">{x.tahun}</span>
              <span className="text-sm text-muted-foreground">{x.jumlah}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
