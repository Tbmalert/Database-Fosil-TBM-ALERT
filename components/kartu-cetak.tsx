"use client";

import { useEffect, useState } from "react";

/**
 * Kartu cetak satu anggota: QR + identitas ringkas, halaman dicetak via
 * CSS print (hanya elemen ini yang tampil). URL diambil dari /api/qr
 * (berisi origin yang benar).
 */
export function KartuCetak({
  tahun,
  id,
  nama,
  divisi,
}: {
  tahun: string;
  id: string;
  nama: string;
  divisi: string;
}) {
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

  function cetak() {
    document.body.classList.add("print-kartu");
    window.print();
    document.body.classList.remove("print-kartu");
  }

  return (
    <>
      <button
        type="button"
        onClick={cetak}
        className="mt-2 inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold hover:bg-secondary print:hidden"
      >
        Cetak kartu
      </button>

      <div id="kartu-anggota" className="hidden print:block">
        <div style={{ textAlign: "center", padding: "24px 0" }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{nama}</h1>
          <p style={{ fontSize: 13, color: "#666", margin: "4px 0 16px" }}>
            {divisi || "Anggota TBM ALERT"} · Angkatan {tahun}
          </p>
          {qr && <img src={qr} alt={`QR ${nama}`} width={200} height={200} style={{ margin: "0 auto" }} />}
          <p style={{ fontSize: 11, color: "#999", marginTop: 12 }}>
            Scan QR untuk membuka data anggota
          </p>
        </div>
      </div>
    </>
  );
}
