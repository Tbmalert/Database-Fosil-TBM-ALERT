import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { ringkasanTahun } from "@/lib/data";
import { DataLive } from "@/components/data-live";

export default async function Data() {
  const sesi = await wajibSesi();
  const r = await ringkasanTahun();
  return <DataLive awal={r} bolehTulis={bolehTulis(sesi.peran)} />;
}
