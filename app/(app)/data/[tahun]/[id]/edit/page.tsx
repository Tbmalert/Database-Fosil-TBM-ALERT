import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { bacaTahun, SheetError } from "@/lib/sheets";
import { tahunSchema, idSchema, KOLOM, type AnggotaInput } from "@/lib/schema";
import { FormAnggota } from "@/components/form-anggota";

export default async function Edit({
  params,
}: {
  params: Promise<{ tahun: string; id: string }>;
}) {
  const sesi = await wajibSesi();
  const { tahun, id } = await params;
  if (!tahunSchema.safeParse(tahun).success || !idSchema.safeParse(id).success) notFound();
  if (!bolehTulis(sesi.peran)) return <p className="text-sm text-muted-foreground">Kamu tidak punya akses untuk mengubah data.</p>;

  let anggota;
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

  const awal = Object.fromEntries(
    KOLOM.filter((k) => k !== "ID").map((k) => [k, anggota[k]])
  ) as AnggotaInput;

  return (
    <div>
      <Link href={`/data/${tahun}/${id}`} className="text-sm text-primary underline">
        ← Kembali
      </Link>
      <h1 className="mt-2 text-xl font-semibold">Edit {anggota["Nama Lengkap"]}</h1>
      <FormAnggota tahun={tahun} id={id} awal={awal} versiLama={JSON.stringify(anggota)} />
    </div>
  );
}
