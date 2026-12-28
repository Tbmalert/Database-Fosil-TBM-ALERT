"use client";

import { useState } from "react";
import { DialogPengaturanTahun } from "@/components/dialog-pengaturan-tahun";

/** Tombol ⋮ yang membuka dialog pengaturan tahun. */
export function TombolPengaturanTahun({
  tahun,
  tersembunyi = false,
  bolehTulis,
  label = `Pengaturan tahun ${tahun}`,
  className = "rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground",
}: {
  tahun: string;
  tersembunyi?: boolean;
  bolehTulis: boolean;
  label?: string;
  className?: string;
}) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        className={className}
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
