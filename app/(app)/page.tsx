import { wajibSesi } from "@/lib/auth";

export default async function Dashboard() {
  const sesi = await wajibSesi();
  return (
    <div>
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Masuk sebagai {sesi.email} ({sesi.peran}).
      </p>
      <p className="mt-6 text-sm text-muted-foreground">Ringkasan data akan tampil di tahap berikutnya.</p>
    </div>
  );
}
