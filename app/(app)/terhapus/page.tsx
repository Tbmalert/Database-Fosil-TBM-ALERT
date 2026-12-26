import Link from "next/link";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { daftarTerhapus, SheetError } from "@/lib/sheets";
import { TombolPulihkan } from "@/components/tombol-pulihkan";

const PER_HALAMAN = 50;

export default async function Terhapus({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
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

  const sp = await searchParams;
  const halaman = Math.max(1, Number(typeof sp.h === "string" ? sp.h : 1) || 1);
  const total = list.length;
  const totalHalaman = Math.max(1, Math.ceil(total / PER_HALAMAN));
  const potong = list.slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Data terhapus</h1>
      <p className="mt-1 text-sm text-muted-foreground angka">
        {total} baris bisa dipulihkan
        {totalHalaman > 1 && ` · halaman ${halaman}/${totalHalaman}`}
      </p>

      {total === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Belum ada data yang dihapus.</p>
      ) : (
        <>
          <ul className="mt-3 divide-y rounded-md border">
            {potong.map((t) => (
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
          {totalHalaman > 1 && (
            <div className="mt-3 flex items-center gap-3 text-sm">
              {halaman > 1 ? (
                <Link href={`/terhapus?h=${halaman - 1}`} className="tautan">
                  ← Sebelumnya
                </Link>
              ) : (
                <span className="text-muted-foreground">← Sebelumnya</span>
              )}
              {halaman < totalHalaman ? (
                <Link href={`/terhapus?h=${halaman + 1}`} className="tautan">
                  Berikutnya →
                </Link>
              ) : (
                <span className="text-muted-foreground">Berikutnya →</span>
              )}
            </div>
          )}
        </>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        Data yang dipulihkan kembali ke sheet tahunnya dengan isi yang sama.
      </p>
    </div>
  );
}
