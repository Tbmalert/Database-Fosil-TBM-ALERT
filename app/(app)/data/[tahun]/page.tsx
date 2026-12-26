import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, daftarTahun, SheetError } from "@/lib/sheets";
import { saringUrut, URUTAN, type Urutan } from "@/lib/data";
import { tahunSchema } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { tautanWa } from "@/lib/hp";
import { TombolCetak } from "@/components/tombol-cetak";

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

  let list;
  try {
    list = saringUrut(await bacaTahun(tahun), q, urut);
    if (tanpaHp) list = list.filter((a) => !a["Nomor HP"].trim());
  } catch (e) {
    const pesan = e instanceof SheetError ? e.message : "Data gagal dimuat";
    return (
      <div>
        <h1 className="text-2xl font-semibold">Data {tahun}</h1>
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
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Data {tahun}</h1>

      <form className="mt-4 flex gap-2 print:hidden" action={`/data/${tahun}`}>
        <input
          name="q"
          defaultValue={q}
          placeholder="Cari nama…"
          className="h-11 flex-1 rounded-md border border-input bg-card px-3 text-base"
        />
        <input type="hidden" name="urut" value={urut} />
        {tanpaHp && <input type="hidden" name="kosong" value="hp" />}
        <button
          type="submit"
          className="h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          Cari
        </button>
      </form>

      <div className="mt-3 flex gap-1 overflow-x-auto pb-1 print:hidden">
        {tahunList.map((t) => (
          <Link
            key={t}
            href={`/data/${t}`}
            className={cn(
              "angka flex min-h-11 shrink-0 items-center rounded-md border px-3 text-sm",
              t === tahun
                ? "border-primary bg-primary font-semibold text-primary-foreground"
                : "border-border text-foreground hover:bg-secondary"
            )}
          >
            {t}
          </Link>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="angka text-sm text-muted-foreground">
          {list.length} orang{q ? ` untuk “${q}”` : ""}
          {tanpaHp ? " tanpa No HP" : ""}
        </p>
        <div className="flex items-center gap-3 print:hidden">
          <TombolCetak />
          <Link href="/cari" className="tautan text-sm">
            Cari semua tahun
          </Link>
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
              className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Tambah
            </Link>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {q ? "Nama tidak ditemukan." : tanpaHp ? "Semua data di tahun ini sudah punya No HP." : "Belum ada data di tahun ini."}
        </p>
      ) : (
        <>
          {/* Desktop: tabel compact */}
          <table className="mt-2 hidden w-full border-separate border-spacing-0 overflow-hidden rounded-md border text-sm md:table">
            <thead>
              <tr className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-3 py-2 font-semibold">Nama</th>
                <th className="hidden px-3 py-2 font-semibold lg:table-cell">Panggilan</th>
                <th className="px-3 py-2 font-semibold">Homebase / Divisi</th>
                <th className="px-3 py-2 font-semibold">No HP</th>
                <th className="px-3 py-2 print:hidden" aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {list.map((a) => {
                const wa = tautanWa(a["Nomor HP"]);
                return (
                  <tr key={a.ID} className="group hover:bg-secondary print:break-inside-avoid">
                    <td className="max-w-[16rem] truncate border-t px-3 py-1.5 font-semibold">
                      <Link href={`/data/${tahun}/${a.ID}`} className="block truncate">
                        {a["Nama Lengkap"]}
                      </Link>
                    </td>
                    <td className="hidden border-t px-3 py-1.5 text-muted-foreground lg:table-cell">
                      {a["Nama Panggilan"] || "—"}
                    </td>
                    <td className="max-w-[14rem] truncate border-t px-3 py-1.5 text-muted-foreground">
                      <Link href={`/data/${tahun}/${a.ID}`} className="block truncate">
                        {[a["Homebase coas saat ini"], a["Divisi/Jabatan Terakhir"]].filter(Boolean).join(" · ") ||
                          "—"}
                      </Link>
                    </td>
                    <td className="angka border-t px-3 py-1.5 text-muted-foreground">{a["Nomor HP"] || "—"}</td>
                    <td className="border-t px-3 py-1.5 text-right print:hidden">
                      {wa && (
                        <a
                          href={wa}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${a["Nama Lengkap"]}`}
                          className="tautan text-xs font-semibold"
                        >
                          WA
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* HP: daftar kartu */}
          <ul className="mt-2 divide-y rounded-md border md:hidden">
            {list.map((a) => {
              const wa = tautanWa(a["Nomor HP"]);
              return (
                <li key={a.ID} className="flex items-center gap-2 pr-4 hover:bg-secondary">
                  <Link
                    href={`/data/${tahun}/${a.ID}`}
                    className="flex min-h-14 min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">
                        {a["Nama Lengkap"]}
                        {a["Nama Panggilan"] && (
                          <span className="font-normal text-muted-foreground"> · {a["Nama Panggilan"]}</span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                        {[a["Homebase coas saat ini"], a["Divisi/Jabatan Terakhir"]].filter(Boolean).join(" · ") ||
                          "—"}
                      </span>
                    </span>
                    <span className="angka shrink-0 text-sm text-muted-foreground">{a["Nomor HP"]}</span>
                  </Link>
                  {wa && (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp ${a["Nama Lengkap"]}`}
                      className="tautan shrink-0 text-sm font-semibold"
                    >
                      WA
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
