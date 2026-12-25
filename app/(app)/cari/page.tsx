import Link from "next/link";
import { wajibSesi } from "@/lib/auth";
import { daftarTahun, bacaBanyakTahun, SheetError } from "@/lib/sheets";
import { cn } from "@/lib/utils";
import { tautanWa } from "@/lib/hp";

export default async function Cari({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await wajibSesi();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  let hasil: { tahun: string; anggota: { ID: string; nama: string; ket: string; hp: string }[] }[] = [];
  let total = 0;
  let pesan = "";
  if (q.length >= 2) {
    try {
      const tahun = await daftarTahun();
      const semua = await bacaBanyakTahun(tahun);
      const kata = q.toLowerCase();
      hasil = tahun
        .map((t) => ({
          tahun: t,
          anggota: (semua.get(t) ?? [])
            .filter(
              (a) =>
                a.ID !== "" &&
                (a["Nama Lengkap"].toLowerCase().includes(kata) ||
                  a["Nama Panggilan"].toLowerCase().includes(kata))
            )
            .map((a) => ({
              ID: a.ID,
              nama: a["Nama Lengkap"],
              ket: [a["Nama Panggilan"], a["Homebase coas saat ini"]].filter(Boolean).join(" · "),
              hp: a["Nomor HP"],
            })),
        }))
        .filter((x) => x.anggota.length > 0);
      total = hasil.reduce((n, x) => n + x.anggota.length, 0);
    } catch (e) {
      pesan = e instanceof SheetError ? e.message : "Data gagal dimuat";
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Cari semua tahun</h1>
      <form className="mt-4 flex gap-2" action="/cari">
        <input
          name="q"
          defaultValue={q}
          placeholder="Cari nama…"
          autoFocus
          className="h-11 flex-1 rounded-md border border-input bg-card px-3 text-base"
        />
        <button
          type="submit"
          className="h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          Cari
        </button>
      </form>

      {pesan && <p className="mt-4 text-sm text-destructive">{pesan}</p>}
      {q.length < 2 ? (
        <p className="mt-4 text-sm text-muted-foreground">Isi minimal 2 huruf untuk mencari.</p>
      ) : !pesan && total === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nama “{q}” tidak ditemukan di tahun mana pun.</p>
      ) : (
        <>
          <p className="angka mt-4 text-sm text-muted-foreground">
            {total} orang di {hasil.length} tahun
          </p>
          {hasil.map((g) => (
            <section key={g.tahun} className="mt-4">
              <h2 className="angka text-sm font-semibold">{g.tahun}</h2>
              <ul className="mt-1 divide-y rounded-md border">
                {g.anggota.map((a) => {
                  const wa = tautanWa(a.hp);
                  return (
                    <li key={a.ID} className="flex items-center gap-2 pr-4 hover:bg-secondary">
                      <Link
                        href={`/data/${g.tahun}/${a.ID}`}
                        className={cn(
                          "flex min-h-14 min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3"
                        )}
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{a.nama}</span>
                          <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                            {a.ket || "—"}
                          </span>
                        </span>
                        <span className="angka shrink-0 text-sm text-muted-foreground">{a.hp}</span>
                      </Link>
                      {wa && (
                        <a
                          href={wa}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${a.nama}`}
                          className="tautan shrink-0 text-sm font-semibold"
                        >
                          WA
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
