"use client";

import { useEffect, useState } from "react";

/** QR anggota dari API server (/api/qr). Tampil saat selesai dimuat. */
export function QrKartu({ tahun, id }: { tahun: string; id: string }) {
  const [qr, setQr] = useState("");

  useEffect(() => {
    let aktif = true;
    fetch(`/api/qr?tahun=${encodeURIComponent(tahun)}&id=${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((j) => {
        if (aktif && j.qr) setQr(j.qr);
      })
      .catch(() => {});
    return () => {
      aktif = false;
    };
  }, [tahun, id]);

  return (
    <div className="flex flex-col items-center gap-2">
      {qr && <img src={qr} alt="QR data anggota" width={160} height={160} className="rounded-md border" />}
      <span className="text-xs text-muted-foreground">Scan untuk buka data</span>
    </div>
  );
}
