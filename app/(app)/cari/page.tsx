import { wajibSesi } from "@/lib/auth";
import { CariLive } from "@/components/cari-live";

export default async function Cari() {
  await wajibSesi();
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Cari semua tahun</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Ketik nama, hasil muncul langsung tanpa menekan tombol.
      </p>
      <CariLive awal="" />
    </div>
  );
}
