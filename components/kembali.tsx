"use client";

import { useRouter } from "next/navigation";

/** Kembali tanpa memuat ulang: pencarian dan posisi gulir tetap. */
export function Kembali({ ke, label }: { ke: string; label: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push(ke);
      }}
      className="tautan text-sm"
    >
      {label}
    </button>
  );
}
