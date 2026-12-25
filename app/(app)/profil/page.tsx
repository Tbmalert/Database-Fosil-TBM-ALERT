import { wajibSesi } from "@/lib/auth";
import { TombolKeluar } from "@/components/tombol-keluar";
import { GantiPassword } from "@/components/ganti-password";

const labelPeran: Record<string, string> = {
  superadmin: "Super admin",
  admin: "Admin",
  viewer: "Viewer",
};

export default async function Profil() {
  const sesi = await wajibSesi();
  const username = sesi.email.split("@")[0];
  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold">Profil</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Username: {username} · Peran: {labelPeran[sesi.peran]}
      </p>
      <div className="mt-4">
        <TombolKeluar />
      </div>

      <h2 className="mt-8 text-sm font-semibold">Ganti password</h2>
      <GantiPassword email={sesi.email} />
    </div>
  );
}
