import { wajibSesi } from "@/lib/auth";
import { TombolKeluar } from "@/components/tombol-keluar";

export default async function Profil() {
  const sesi = await wajibSesi();
  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold">Profil</h1>
      <p className="mt-2 text-sm text-muted-foreground">Akun: {sesi.email}</p>
      <p className="text-sm text-muted-foreground">Peran: {sesi.peran}</p>
      <div className="mt-4">
        <TombolKeluar />
      </div>
      <p className="mt-6 text-sm text-muted-foreground">Ganti password akan tersedia di tahap berikutnya.</p>
    </div>
  );
}
