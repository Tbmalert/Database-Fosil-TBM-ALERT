import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { daftarTahunTampil } from "@/lib/sheets";
import { tahunSchema } from "@/lib/schema";
import { FormAnggota } from "@/components/form-anggota";

export default async function Tambah({ params }: { params: Promise<{ tahun: string }> }) {
  const sesi = await wajibSesi();
  const { tahun } = await params;
  if (!tahunSchema.safeParse(tahun).success) notFound();
  if (!bolehTulis(sesi.peran)) return <p className="text-sm text-muted-foreground">Kamu tidak punya akses untuk menambah data.</p>;
  if (!(await daftarTahunTampil()).includes(tahun)) notFound();

  return (
    <div>
      <Link href={`/data/${tahun}`} className="text-sm text-primary underline">
        ← Kembali
      </Link>
      <h1 className="mt-2 text-xl font-semibold">Tambah data {tahun}</h1>
      <FormAnggota tahun={tahun} />
    </div>
  );
}
