import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, SheetError } from "@/lib/sheets";
import { tahunSchema, idSchema, KOLOM, type Anggota } from "@/lib/schema";
import { TombolHapus } from "@/components/tombol-hapus";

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
        <Link href={`/data/${tahun}`} className="mt-3 inline-block text-sm text-primary underline">
          Coba lagi
        </Link>
      </div>
    );
  }
  if (!anggota) notFound();

  return (
    <div className="max-w-2xl">
      <Link href={`/data/${tahun}`} className="text-sm text-primary underline">
        ← Kembali ke data {tahun}
      </Link>
      <h1 className="mt-2 text-xl font-semibold">{anggota["Nama Lengkap"]}</h1>
      {bolehTulis(sesi.peran) && (
        <div className="mt-3 flex gap-2">
          <Link
            href={`/data/${tahun}/${id}/edit`}
            className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium hover:bg-secondary"
          >
            Edit
          </Link>
          <TombolHapus tahun={tahun} id={id} nama={anggota["Nama Lengkap"]} />
        </div>
      )}
      <dl className="mt-4 divide-y rounded-lg border bg-card">
        {KOLOM.filter((k) => k !== "Nama Lengkap").map((k) => (
          <div key={k} className="grid grid-cols-2 gap-3 px-4 py-3">
            <dt className="text-sm text-muted-foreground">{k}</dt>
            <dd className="text-sm break-words">{anggota[k] || "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
