import { wajibSesi } from "@/lib/auth";
import { bolehTulis } from "@/lib/roles";
import { ringkasanTahun } from "@/lib/data";
import { daftarTahunTersembunyi } from "@/lib/pengaturan-tahun";
import { DataLive } from "@/components/data-live";

export default async function Data() {
  const sesi = await wajibSesi();
  const [r, tersembunyi] = await Promise.all([ringkasanTahun(), daftarTahunTersembunyi()]);
  return (
    <DataLive
      awal={r}
      bolehTulis={bolehTulis(sesi.peran)}
      tersembunyi={Object.fromEntries([...tersembunyi].map((t) => [t, true]))}
    />
  );
}
