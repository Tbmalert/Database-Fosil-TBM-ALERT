import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, daftarTahun, SheetError } from "@/lib/sheets";
import { saringUrut, URUTAN, type Urutan } from "@/lib/data";
import { tahunSchema, KOLOM, type Anggota } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { tautanWa } from "@/lib/hp";
import { TombolCetak } from "@/components/tombol-cetak";

/** Kolom yang ditampilkan di tabel lengkap (semua kolom sheet). */
const KOLOM_TABEL = KOLOM.filter((k) => k !== "ID");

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
  const tanpaHp = sp.kosong === "hp" && bolehTulis(sesi.peran);

  const tahunList = await daftarTahun();
  if (!tahunList.includes(tahun)) notFound();

  let list: Anggota[];
  try {
    list = saringUrut(await bacaTahun(tahun), q, urut);
    if (tanpaHp) list = list.filter((a) => !a["Nomor HP"].trim());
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

  const qs = new URLSearchParams();
  if (q) qs.set("q", q);
  if (urut !== "nama") qs.set("urut", urut);
  if (!tanpaHp) qs.set("kosong", "hp");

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
          </h1>
          <p className="angka mt-1 text-sm text-muted-foreground">
            {list.length} orang{q ? ` untuk “${q}”` : ""}
            {tanpaHp ? " tanpa No HP" : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <TombolCetak />
          {bolehTulis(sesi.peran) && (
            <Link
              href={`/data/${tahun}?${qs.toString()}`}
              className={tanpaHp ? "text-sm font-semibold" : "tautan text-sm"}
            >
              {tanpaHp ? "Tampilkan semua" : "Tanpa No HP"}
            </Link>
          )}
          {bolehTulis(sesi.peran) && (
            <a href={`/api/ekspor?tahun=${tahun}`} className="tautan text-sm">
              Ekspor
            </a>
          )}
          {bolehTulis(sesi.peran) && (
            <Link
              href={`/data/${tahun}/tambah`}
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              Tambah
            </Link>
          )}
        </div>
      </div>

      {/* Cari */}
      <form className="mt-4 flex gap-2 print:hidden" action={`/data/${tahun}`}>
        <input
          name="q"
          defaultValue={q}
          placeholder="Cari nama…"
          className="h-10 flex-1 rounded-md border border-input bg-white px-3 text-sm"
        />
        <input type="hidden" name="urut" value={urut} />
        {tanpaHp && <input type="hidden" name="kosong" value="hp" />}
        <button
          type="submit"
          className="h-10 rounded-md border border-primary bg-white px-4 text-sm font-semibold text-primary transition hover:bg-accent"
        >
          Cari
        </button>
      </form>

      {/* Pemilih tahun */}
      <div className="mt-3 flex gap-1 overflow-x-auto pb-1 print:hidden">
        {tahunList.map((t) => (
          <Link
            key={t}
            href={`/data/${t}`}
            className={cn(
              "angka flex min-h-9 shrink-0 items-center rounded-full border px-3 text-sm",
              t === tahun
                ? "border-primary bg-primary font-semibold text-white"
                : "border-border bg-white text-foreground hover:bg-secondary"
            )}
          >
            {t}
          </Link>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {q ? "Nama tidak ditemukan." : tanpaHp ? "Semua data di tahun ini sudah punya No HP." : "Belum ada data di tahun ini."}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] print:border-0 print:shadow-none">
          <table className="w-full min-w-[64rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
                {KOLOM_TABEL.map((k) => (
                  <th
                    key={k}
                    className={cn(
                      "whitespace-nowrap px-3 py-2.5 font-semibold",
                      k === "Nama Lengkap" && "sticky left-0 z-10 bg-secondary"
                    )}
                  >
                    {k}
                  </th>
                ))}
                <th className="px-3 py-2.5 print:hidden" aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {list.map((a) => {
                const wa = tautanWa(a["Nomor HP"]);
                return (
                  <tr key={a.ID} className="border-b border-border/60 hover:bg-secondary/60 print:break-inside-avoid">
                    {KOLOM_TABEL.map((k) => (
                      <td
                        key={k}
                        className={cn(
                          "max-w-[12rem] truncate px-3 py-2",
                          k === "Nama Lengkap" && "sticky left-0 z-10 bg-white hover:bg-secondary/60"
                        )}
                      >
                        {k === "Nama Lengkap" ? (
                          <Link href={`/data/${tahun}/${a.ID}`} className="font-semibold hover:text-primary">
                            {a[k] || "—"}
                          </Link>
                        ) : (
                          <span className={cn("text-muted-foreground", (k === "Nomor HP" || k === "Nomor ALERT") && "angka")}>
                            {a[k] || "—"}
                          </span>
                        )}
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-3 py-2 text-right print:hidden">
                      {wa ? (
                        <a
                          href={wa}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${a["Nama Lengkap"]}`}
                          className="tautan text-xs font-semibold"
                        >
                          WA
                        </a>
                      ) : (
                        <Link href={`/data/${tahun}/${a.ID}`} className="tautan text-xs">
                          Detail
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
