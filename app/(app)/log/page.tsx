import { wajibSesi } from "@/lib/auth";
import { bolehKelolaAkun } from "@/lib/roles";
import { daftarLog, SheetError } from "@/lib/sheets";

export default async function Log() {
  const sesi = await wajibSesi();
  if (!bolehKelolaAkun(sesi.peran)) {
    return <p className="text-sm text-muted-foreground">Halaman ini hanya untuk super admin.</p>;
  }

  let list;
  try {
    list = await daftarLog();
  } catch (e) {
    const pesan = e instanceof SheetError ? e.message : "Data gagal dimuat";
    return <p className="text-sm text-destructive">{pesan}</p>;
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Log aktivitas</h1>
      <p className="mt-1 text-sm text-muted-foreground angka">{list.length} catatan terakhir</p>

      {list.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Belum ada aktivitas tercatat.</p>
      ) : (
        <ul className="mt-3 divide-y rounded-md border">
          {list.map((l, i) => (
            <li key={`${l.waktu}-${l.id}-${i}`} className="px-4 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold capitalize">{l.aksi}</p>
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
