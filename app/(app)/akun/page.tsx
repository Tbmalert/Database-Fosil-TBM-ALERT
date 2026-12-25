import { wajibSesi } from "@/lib/auth";
import { bolehKelolaAkun } from "@/lib/roles";
import { daftarAkun } from "@/lib/akun";
import { AkunPanel } from "@/components/akun-panel";

export default async function Akun() {
  const sesi = await wajibSesi();
  if (!bolehKelolaAkun(sesi.peran)) {
    return <p className="text-sm text-muted-foreground">Halaman ini hanya untuk super admin.</p>;
  }
  const list = await daftarAkun();
  return (
    <div>
      <h1 className="text-xl font-semibold">Kelola akun</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Ubah peran, reset password, atau nonaktifkan akun. Perubahan langsung mencabut sesi pengguna.
      </p>
      <div className="mt-4">
        <AkunPanel awal={list} />
      </div>
    </div>
  );
}
