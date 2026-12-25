import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { daftarTerhapus, SheetError } from "@/lib/sheets";
import { TombolPulihkan } from "@/components/tombol-pulihkan";

export default async function Terhapus() {
  const sesi = await wajibSesi();
  if (!bolehTulis(sesi.peran)) {
    return <p className="text-sm text-muted-foreground">Halaman ini hanya untuk admin.</p>;
  }

  let list;
  try {
    list = await daftarTerhapus();
  } catch (e) {
    const pesan = e instanceof SheetError ? e.message : "Data gagal dimuat";
    return <p className="text-sm text-destructive">{pesan}</p>;
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Data terhapus</h1>
      <p className="mt-1 text-sm text-muted-foreground angka">{list.length} baris bisa dipulihkan</p>

      {list.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Belum ada data yang dihapus.</p>
      ) : (
        <ul className="mt-3 divide-y rounded-md border">
          {list.map((t) => (
            <li key={`${t.nomorBaris}-${t.anggota.ID}`} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{t.anggota["Nama Lengkap"] || "—"}</p>
                <p className="mt-0.5 truncate text-sm text-muted-foreground">
                  <span className="angka">{t.tahun}</span> · {t.anggota["Nama Panggilan"] || "—"} ·{" "}
                  <span className="angka">{t.waktu}</span>
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">oleh {t.oleh}</p>
              </div>
              <TombolPulihkan nomorBaris={t.nomorBaris} id={t.anggota.ID} nama={t.anggota["Nama Lengkap"]} />
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        Data yang dipulihkan kembali ke sheet tahunnya dengan isi yang sama.
      </p>
    </div>
  );
}
