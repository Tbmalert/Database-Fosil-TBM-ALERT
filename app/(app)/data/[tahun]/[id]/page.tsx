import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, SheetError } from "@/lib/sheets";
import { tahunSchema, idSchema, KOLOM, type Anggota } from "@/lib/schema";
import { TombolHapus } from "@/components/tombol-hapus";
import { Kembali } from "@/components/kembali";
import { QrKartu } from "@/components/qr-kartu";
import { CetakDetail } from "@/components/cetak-detail";
import { tautanWa, tampilHp } from "@/lib/hp";
import { tautanKontak } from "@/lib/tautan-kontak";

export default async function Detail({
  params,
}: {
  params: Promise<{ tahun: string; id: string }>;
}) {
  const sesi = await wajibSesi();
  const { tahun, id } = await params;
  if (!tahunSchema.safeParse(tahun).success || !idSchema.safeParse(id).success) notFound();

  let anggota: Anggota | undefined;
  try {
    anggota = (await bacaTahun(tahun)).find((a) => a.ID === id);
  } catch (e) {
    const pesan = e instanceof SheetError ? e.message : "Data gagal dimuat";
    return (
      <div>
        <p className="text-sm text-destructive">{pesan}</p>
        <Link href={`/data/${tahun}`} className="tautan mt-3 inline-block text-sm">
          Coba lagi
        </Link>
      </div>
    );
  }
  if (!anggota) notFound();
  const wa = tautanWa(anggota["Nomor HP"]);

  return (
    <div className="max-w-2xl">
      <Kembali ke={`/data/${tahun}`} label={`← Kembali ke data ${tahun}`} />
      <h1 className="mt-2 text-2xl font-semibold">{anggota["Nama Lengkap"]}</h1>
      <p className="mt-0.5 text-sm text-muted-foreground">{anggota["Divisi/Jabatan Terakhir"] || "—"}</p>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold hover:bg-secondary"
        >
          WhatsApp {tampilHp(anggota["Nomor HP"])}
        </a>
      )}

      {bolehTulis(sesi.peran) && (
        <div className="mt-4 flex gap-2">
          <Link
            href={`/data/${tahun}/${id}/edit`}
            className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold hover:bg-secondary"
          >
            Edit
          </Link>
          <TombolHapus tahun={tahun} id={id} nama={anggota["Nama Lengkap"]} />
        </div>
      )}

      <div className="mt-4 flex justify-center rounded-md border border-border p-4 bg-card print:hidden">
        <QrKartu tahun={tahun} id={id} />
      </div>

      <CetakDetail
        tahun={tahun}
        id={id}
        nama={anggota["Nama Lengkap"]}
        divisi={anggota["Divisi/Jabatan Terakhir"] || ""}
        data={KOLOM.filter((k) => k !== "Nama Lengkap").map((k) => [
          k,
          k === "Nomor HP" ? tampilHp(anggota[k]) || anggota[k] || "" : anggota[k] || "",
        ])}
      />

      <dl className="mt-5 divide-y rounded-md border">
        {KOLOM.filter((k) => k !== "Nama Lengkap").map((k) => {
          const ta = tautanKontak(k, anggota[k]);
          return (
            <div key={k} className="grid grid-cols-2 gap-3 px-4 py-3">
              <dt className="text-sm text-muted-foreground">{k}</dt>
              <dd className="angka break-words text-sm">
                {ta ? (
                  <a
                    href={ta}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    {k === "Nomor HP" ? tampilHp(anggota[k]) || anggota[k] : anggota[k]}
                    <span aria-hidden className="text-[10px] print:hidden">↗</span>
                  </a>
                ) : k === "Nomor HP"
                  ? tampilHp(anggota[k]) || "—"
                  : anggota[k] || "—"}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
