import Link from "next/link";

export default function TidakDitemukan() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
      <p className="text-lg font-semibold">Halaman tidak ditemukan</p>
      <p className="text-sm text-muted-foreground">Data atau halaman yang dicari tidak ada.</p>
      <Link href="/" className="text-sm text-primary underline">
        Kembali ke dashboard
      </Link>
    </main>
  );
}
