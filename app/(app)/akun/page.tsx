import { wajibSesi } from "@/lib/auth";
import { bolehKelolaAkunTulis } from "@/lib/roles";
import { daftarAkun } from "@/lib/akun";
import { AkunPanel } from "@/components/akun-panel";

export default async function Akun() {
  const sesi = await wajibSesi();
  if (!bolehKelolaAkunTulis(sesi.peran)) {
    return <p className="text-sm text-muted-foreground">Halaman ini hanya untuk admin dan super admin.</p>;
  }
  const list = await daftarAkun();
  return (
    <div>
      <h1 className="text-xl font-semibold">Kelola akun</h1>
      <div className="mt-4">
        <AkunPanel awal={list} peran={sesi.peran} />
      </div>
    </div>
  );
}
