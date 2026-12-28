"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogPengaturanTahun } from "@/components/dialog-pengaturan-tahun";

/**
 * Tombol yang membuka dialog pengaturan tahun.
 * mode="icon" → ikon ⋮ (dipakai card tahun); mode="tombol" → tombol berlabel
 * (dipakai toolbar halaman tabel, sejajar dengan tombol lain).
 */
export function TombolPengaturanTahun({
  tahun,
  tersembunyi = false,
  bolehTulis,
  mode = "icon",
  label = "Pengaturan",
  className,
}: {
  tahun: string;
  tersembunyi?: boolean;
  bolehTulis: boolean;
  mode?: "icon" | "tombol";
  label?: string;
  className?: string;
}) {
  const [buka, setBuka] = useState(false);

  if (mode === "tombol") {
    return (
      <>
        <Button variant="outline" size="sm" onClick={() => setBuka(true)}>
          {label}
        </Button>
        <DialogPengaturanTahun
          tahun={tahun}
          tersembunyi={tersembunyi}
          bolehTulis={bolehTulis}
          buka={buka}
          tutup={() => setBuka(false)}
        />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        className={className ?? "rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setBuka(true);
        }}
      >
        ⋮
      </button>
      <DialogPengaturanTahun
        tahun={tahun}
        tersembunyi={tersembunyi}
        bolehTulis={bolehTulis}
        buka={buka}
        tutup={() => setBuka(false)}
      />
    </>
  );
}
