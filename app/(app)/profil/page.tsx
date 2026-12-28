import { wajibSesi } from "@/lib/auth";
import { namaTampil, LABEL_JABATAN, type Jabatan } from "@/lib/roles";
import { TombolKeluar } from "@/components/tombol-keluar";
import { GantiPassword } from "@/components/ganti-password";

const labelPeran: Record<string, string> = {
  superadmin: "Super admin",
  admin: "Admin",
  viewer: "Viewer",
};

export default async function Profil() {
  const sesi = await wajibSesi();
  const username = namaTampil(sesi.nama, sesi.jabatan);
  const jabatan = sesi.jabatan && sesi.jabatan in LABEL_JABATAN ? LABEL_JABATAN[sesi.jabatan as Jabatan] : "Anggota";
  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold">Profil</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Username: {username} · Peran: {labelPeran[sesi.peran]} · Jabatan: {jabatan}
      </p>
      <div className="mt-4">
        <TombolKeluar />
      </div>

      <h2 className="mt-8 text-sm font-semibold">Ganti password</h2>
      <GantiPassword email={sesi.email} />
    </div>
  );
}
