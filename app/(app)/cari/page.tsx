import { wajibSesi } from "@/lib/auth";
import { CariLive } from "@/components/cari-live";

export default async function Cari() {
  await wajibSesi();
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Cari semua tahun</h1>
      <CariLive awal="" />
    </div>
  );
}
