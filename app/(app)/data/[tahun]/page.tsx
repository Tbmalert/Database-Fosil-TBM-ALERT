import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, daftarTahunTampil, SheetError } from "@/lib/sheets";
import { daftarTahunTersembunyi } from "@/lib/pengaturan-tahun";
import { URUTAN, type Urutan } from "@/lib/urutan";
import { tahunSchema, type Anggota } from "@/lib/schema";
import { TabelLive } from "@/components/tabel-live";
import { TombolPengaturanTahun } from "@/components/tombol-pengaturan-tahun";

export default async function DaftarData({
  params,
  searchParams,
}: {
  params: Promise<{ tahun: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sesi = await wajibSesi();
  const { tahun } = await params;
  if (!tahunSchema.safeParse(tahun).success) notFound();

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const urutRaw = typeof sp.urut === "string" ? sp.urut : "nama";
  const urut = (URUTAN as readonly string[]).includes(urutRaw) ? (urutRaw as Urutan) : "nama";

  const tahunList = await daftarTahunTampil();
  if (!tahunList.includes(tahun)) notFound();
  const tersembunyi = (await daftarTahunTersembunyi()).has(tahun);

  let list: Anggota[];
  try {
    list = await bacaTahun(tahun);
  } catch (e) {
    const pesan = e instanceof SheetError ? e.message : "Data gagal dimuat";
    return (
      <div>
        <h1 className="font-headline text-2xl font-bold">Data {tahun}</h1>
        <div className="mt-4 rounded-md border p-4">
          <p className="text-sm text-destructive">{pesan}</p>
          <Link href={`/data/${tahun}`} className="tautan mt-3 inline-block text-sm">
            Coba lagi
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-full">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/data" className="tautan text-xs">
            ← Semua tahun
          </Link>
          <h1 className="font-headline mt-0.5 text-2xl font-bold tracking-tight md:text-3xl">
            Angkatan {tahun}
            {tersembunyi && (
              <span className="ml-2 rounded bg-secondary px-1.5 py-0.5 align-middle text-xs font-semibold text-muted-foreground">
                tersembunyi
              </span>
            )}
          </h1>
          <p className="angka mt-1 text-sm text-muted-foreground">{list.length} orang</p>
        </div>
        <TombolPengaturanTahun
          tahun={tahun}
          tersembunyi={tersembunyi}
          bolehTulis={bolehTulis(sesi.peran)}
          className="rounded-md border border-border bg-card px-3 text-sm hover:bg-secondary"
          label={`Pengaturan angkatan ${tahun}`}
        />
      </div>

      {/* Pemilih tahun */}
      <div className="mt-3 flex gap-1 overflow-x-auto pb-1 print:hidden">
        {tahunList.map((t) => (
          <Link
            key={t}
            href={`/data/${t}`}
            className={
              "angka flex min-h-9 shrink-0 items-center rounded-full border px-3 text-sm " +
              (t === tahun
                ? "border-primary bg-primary font-semibold text-white"
                : "border-border bg-card text-foreground hover:bg-secondary")
            }
          >
            {t}
          </Link>
        ))}
      </div>

      <TabelLive
        tahun={tahun}
        awal={list}
        qAwal={q}
        urutAwal={urut}
        bolehTulis={bolehTulis(sesi.peran)}
      />
    </div>
  );
}
