"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Cetak detail satu anggota: kop hitam (logo + judul), data di kiri,
 * QR di kolom kanan, watermark "TBM ALERT FKIK UMY" + logo samar.
 * Dicetak via CSS print (class print-detail di body).
 */
export function CetakDetail({
  tahun,
  id,
  nama,
  divisi,
  data,
}: {
  tahun: string;
  id: string;
  nama: string;
  divisi: string;
  data: [string, string][];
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
    document.body.classList.add("print-detail");
    window.print();
    document.body.classList.remove("print-detail");
  }

  const [terpasang, setTerpasang] = useState(false);
  useEffect(() => setTerpasang(true), []);

  return (
    <>
      <button
        type="button"
        onClick={cetak}
        className="mt-3 inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold hover:bg-secondary print:hidden"
      >
        Cetak detail
      </button>

      {terpasang &&
        createPortal(
          <div id="cetak-detail-portal">
            <div id="cetak-detail">
        {/* Kop atas: latar hitam, logo + judul */}
        <div className="kop-cetak">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tbm-96.png" alt="Logo TBM ALERT" className="kop-logo" />
          <div>
            <p className="kop-judul">DATABASE FOSIL TBM ALERT</p>
            <p className="kop-sub">FKIK UMY · Detail anggota angkatan {tahun}</p>
          </div>
        </div>

        {/* Watermark: logo saja di tengah tiap halaman */}
        <div className="watermark" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tbm.png" alt="" className="watermark-logo" />
        </div>

        {/* Isi: data kiri, QR kanan */}
        <div className="isi-cetak">
          <table className="tabel-data">
            <tbody>
              {data.map(([k, v]) => (
                <tr key={k}>
                  <td className="td-label">{k}</td>
                  <td className="td-nilai">{v || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="kolom-qr">
            {qr ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={qr} alt={`QR ${nama}`} className="qr-img" />
            ) : (
              <p className="qr-tunggu">QR dimuat…</p>
            )}
            <p className="qr-teks">
              Scan untuk membuka
              <br />
              data {nama}
            </p>
          </div>
        </div>

        {/* Kop bawah */}
        <div className="kop-bawah">
          <p>Cetak dari Database Fosil TBM ALERT · FKIK UMY</p>
        </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
