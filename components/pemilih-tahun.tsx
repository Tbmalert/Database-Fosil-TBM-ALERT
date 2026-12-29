"use client";

import { useRouter } from "next/navigation";

/**
 * Pemilih tahun berupa dropdown: pilih angkatan lalu navigasi ke
 * halaman data tahun tersebut.
 */
export function PemilihTahun({ tahunList, tahun }: { tahunList: string[]; tahun: string }) {
  const router = useRouter();

  return (
    <select
      value={tahun}
      onChange={(e) => router.push(`/data/${e.target.value}`)}
      className="angka h-9 rounded-md border border-input bg-card px-2.5 text-sm text-muted-foreground print:hidden"
      aria-label="Pilih angkatan"
    >
      {tahunList.map((t) => (
        <option key={t} value={t}>
          Angkatan {t}
        </option>
      ))}
    </select>
  );
}
