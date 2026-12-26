"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Batas error route group (app): tampil bila render halaman melempar error. */
export default function GalatApl({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <p className="text-lg font-semibold">Ada yang salah</p>
      <p className="max-w-md text-sm text-muted-foreground">
        Halaman gagal dimuat. Coba lagi, atau kembali ke dashboard bila masih error.
      </p>
      {error.digest && <p className="angka text-xs text-muted-foreground">Kode: {error.digest}</p>}
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold hover:bg-secondary"
        >
          Coba lagi
        </button>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold hover:bg-secondary"
        >
          Ke dashboard
        </Link>
      </div>
    </div>
  );
}
