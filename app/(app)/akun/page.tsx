import { wajibSesi } from "@/lib/auth";
import { bolehKelolaAkun } from "@/lib/roles";

export default async function Akun() {
  const sesi = await wajibSesi();
  if (!bolehKelolaAkun(sesi.peran)) return <p className="text-sm text-muted-foreground">Halaman ini hanya untuk super admin.</p>;
  return (
    <div>
      <h1 className="text-xl font-semibold">Kelola akun</h1>
      <p className="mt-2 text-sm text-muted-foreground">Daftar akun akan tampil di tahap berikutnya.</p>
    </div>
  );
}
