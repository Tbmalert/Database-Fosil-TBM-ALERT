import { redirect } from "next/navigation";
import { ringkasanTahun } from "@/lib/data";

export default async function Data() {
  const r = await ringkasanTahun();
  if (r.length === 0) return <p className="text-sm text-muted-foreground">Belum ada sheet tahun di spreadsheet.</p>;
  redirect(`/data/${r[r.length - 1].tahun}`);
}
