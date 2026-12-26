import { wajibSesi } from "@/lib/auth";
import { bolehKelolaAkun } from "@/lib/roles";
import { daftarLog, SheetError } from "@/lib/sheets";

const TAB = ["semua", "data", "akses"] as const;
type Tab = (typeof TAB)[number];

export default async function Log({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: string; oleh?: string }>;
}) {
  const sesi = await wajibSesi();
  if (!bolehKelolaAkun(sesi.peran)) {
    return <p className="text-sm text-muted-foreground">Halaman ini hanya untuk super admin.</p>;
  }

  const { jenis: jenisParam, oleh: olehParam } = await searchParams;
  const jenis: Tab = (TAB as readonly string[]).includes(jenisParam ?? "")
    ? (jenisParam as Tab)
    : "semua";
  const kunciOleh = (olehParam ?? "").trim().toLowerCase();

  let list;
  try {
    list = await daftarLog();
  } catch (e) {
    const pesan = e instanceof SheetError ? e.message : "Data gagal dimuat";
    return <p className="text-sm text-destructive">{pesan}</p>;
  }
  const tersaring = list.filter(
    (l) =>
      (jenis === "semua" || l.jenis === jenis) &&
      (!kunciOleh || l.oleh.toLowerCase().includes(kunciOleh))
  );

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Log aktivitas</h1>
      <p className="mt-1 text-sm text-muted-foreground angka">
        {tersaring.length} catatan terakhir
      </p>

      <nav className="mt-3 flex gap-1 rounded-md border p-1 w-fit">
        {TAB.map((t) => (
          <a
            key={t}
            href={t === "semua" ? "/log" : `/log?jenis=${t}`}
            className={
              "rounded px-3 py-1.5 text-sm capitalize " +
              (jenis === t ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground hover:bg-muted")
            }
          >
            {t}
          </a>
        ))}
      </nav>

      {/* Filter pengguna */}
      <form className="mt-3 flex gap-2" action="/log">
        <input type="hidden" name="jenis" value={jenis} />
        <input
          name="oleh"
          defaultValue={olehParam ?? ""}
          placeholder="Filter pengguna…"
          className="h-10 flex-1 rounded-md border border-input bg-card px-3 text-sm"
        />
        <button
          type="submit"
          className="h-10 rounded-md border border-primary bg-card px-4 text-sm font-semibold text-primary transition hover:bg-accent"
        >
          Filter
        </button>
      </form>

      {tersaring.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Belum ada aktivitas tercatat.</p>
      ) : (
        <ul className="mt-3 divide-y rounded-md border">
          {tersaring.map((l, i) => (
            <li key={`${l.waktu}-${l.id}-${i}`} className="px-4 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold capitalize">
                  <span
                    className={
                      "mr-2 rounded px-1.5 py-0.5 text-xs " +
                      (l.jenis === "akses"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-muted text-muted-foreground")
                    }
                  >
                    {l.jenis || "data"}
                  </span>
                  {l.aksi}
                </p>
                <p className="angka shrink-0 text-xs text-muted-foreground">{l.waktu}</p>
              </div>
              <p className="mt-0.5 truncate text-sm">
                {l.keterangan || "—"}
                {l.tahun && <span className="angka text-muted-foreground"> · {l.tahun}</span>}
                {l.id && <span className="angka text-muted-foreground"> · {l.id}</span>}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">oleh {l.oleh}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
