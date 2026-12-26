import Link from "next/link";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { ringkasanTahun } from "@/lib/data";
import { BuatTahun } from "@/components/buat-tahun";

export default async function Data() {
  const sesi = await wajibSesi();
  const r = await ringkasanTahun();
  const total = r.reduce((n, x) => n + x.jumlah, 0);
  const maks = Math.max(1, ...r.map((x) => x.jumlah));

  if (r.length === 0) {
    return <p className="text-sm text-muted-foreground">Belum ada sheet tahun di spreadsheet.</p>;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-2xl font-bold tracking-tight md:text-3xl">Data</h1>
          <p className="mt-1 text-sm text-muted-foreground angka">
            {r.length} tahun angkatan · {total} anggota
          </p>
        </div>
        {bolehTulis(sesi.peran) && <BuatTahun />}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...r].reverse().map((x) => {
          const juara = x.jumlah === maks && x.jumlah > 0;
          return (
            <Link
              key={x.tahun}
              href={`/data/${x.tahun}`}
              className="group rounded-lg border border-border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:border-primary/40 hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
            >
              <div className="flex items-start justify-between">
                <p className="angka font-headline text-2xl font-bold tracking-tight">{x.tahun}</p>
                {juara && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-primary">
                    Terbanyak
                  </span>
                )}
              </div>
              <p className="angka mt-2 text-3xl font-bold tracking-tight text-primary">{x.jumlah}</p>
              <p className="mt-1 text-xs text-muted-foreground">anggota terdaftar</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary/80"
                  style={{ width: `${Math.max(4, (x.jumlah / maks) * 100)}%` }}
                />
              </div>
              <p className="mt-3 text-sm font-semibold text-primary opacity-0 transition group-hover:opacity-100">
                Buka tabel data →
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
