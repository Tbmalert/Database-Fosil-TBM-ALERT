import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, daftarTahun, SheetError } from "@/lib/sheets";
import { saringUrut, URUTAN, type Urutan } from "@/lib/data";
import { tahunSchema, KOLOM } from "@/lib/schema";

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

  const tahunList = await daftarTahun();
  if (!tahunList.includes(tahun)) notFound();

  let list;
  try {
    list = saringUrut(await bacaTahun(tahun), q, urut);
  } catch (e) {
    const pesan = e instanceof SheetError ? e.message : "Data gagal dimuat";
    return (
      <div>
        <h1 className="text-xl font-semibold">Data {tahun}</h1>
        <div className="mt-4 rounded-lg border bg-card p-4">
          <p className="text-sm text-destructive">{pesan}</p>
          <Link href={`/data/${tahun}`} className="mt-3 inline-block text-sm text-primary underline">
            Coba lagi
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Data {tahun}</h1>
        <div className="flex gap-2">
          <Link href="/" className="inline-flex min-h-11 items-center text-sm text-primary underline">
            Ganti tahun
          </Link>
          {bolehTulis(sesi.peran) && (
            <>
              <a
                href={`/api/ekspor?tahun=${tahun}`}
                className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium hover:bg-secondary"
              >
                Ekspor
              </a>
              <Link
                href={`/data/${tahun}/tambah`}
                className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
              >
                Tambah
              </Link>
            </>
          )}
        </div>
      </div>

      <form className="mt-4 flex flex-col gap-2 sm:flex-row" action={`/data/${tahun}`}>
        <input
          name="q"
          defaultValue={q}
          placeholder="Cari nama…"
          className="h-11 flex-1 rounded-md border border-input bg-card px-3"
        />
        <div className="flex gap-2">
          <select
            name="urut"
            defaultValue={urut}
            className="h-11 rounded-md border border-input bg-card px-2"
            aria-label="Urutkan"
          >
            <option value="nama">Nama A–Z</option>
            <option value="nama-turun">Nama Z–A</option>
            <option value="id">ID</option>
          </select>
          <button
            type="submit"
            className="h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Cari
          </button>
        </div>
      </form>

      <p className="mt-3 text-sm text-muted-foreground">
        {list.length} data{q ? ` untuk “${q}”` : ""}
      </p>

      {list.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {q ? "Nama tidak ditemukan." : "Belum ada data di tahun ini."}
        </p>
      ) : (
        <>
          {/* HP: kartu */}
          <ul className="mt-3 space-y-2 md:hidden">
            {list.map((a) => (
              <li key={a.ID}>
                <Link href={`/data/${tahun}/${a.ID}`} className="block rounded-lg border bg-card p-4">
                  <p className="font-medium">{a["Nama Lengkap"]}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[a["Divisi/Jabatan Terakhir"], a["Homebase coas saat ini"], a["Nomor HP"]]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop: tabel */}
          <div className="mt-3 hidden overflow-x-auto rounded-lg border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="bg-secondary text-left">
                <tr>
                  {KOLOM.map((k) => (
                    <th key={k} className="whitespace-nowrap px-3 py-2 font-medium">
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.ID} className="border-t hover:bg-secondary/50">
                    {KOLOM.map((k) => (
                      <td key={k} className="whitespace-nowrap px-3 py-2">
                        {k === "Nama Lengkap" ? (
                          <Link href={`/data/${tahun}/${a.ID}`} className="text-primary underline">
                            {a["Nama Lengkap"]}
                          </Link>
                        ) : (
                          a[k]
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
