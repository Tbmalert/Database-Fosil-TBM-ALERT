"use client";

import { useState } from "react";
import type { Kesehatan } from "@/lib/kesehatan";

const WARNA = [
  "#ED5D4A", "#0891B2", "#059669", "#65A30D", "#D97706",
  "#DC2626", "#DB2777", "#7C3AED", "#4F46E5", "#0D9488",
];

function warnaTahun(i: number): string {
  return WARNA[i % WARNA.length];
}

/** Donut chart SVG murni (tanpa library): stroke-dasharray per segmen.
 *  Ditekan → popup info database (jumlah sheet, data, kesehatan). */
export function Donut({
  data,
  kesehatan,
}: {
  data: { tahun: string; jumlah: number }[];
  kesehatan: Kesehatan;
}) {
  const [buka, setBuka] = useState(false);
  const total = data.reduce((n, x) => n + x.jumlah, 0);
  const R = 15.9155; // keliling lingkaran r=50 → 100
  let offset = 25; // mulai dari atas
  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        className="relative h-40 w-40 shrink-0 transition hover:scale-105 sm:h-48 sm:w-48"
        aria-label="Lihat info database"
      >
        <svg viewBox="0 0 42 42" className="h-full w-full -rotate-0">
          <circle cx="21" cy="21" r={R} fill="none" stroke="#F4F4F5" strokeWidth="6" />
          {total > 0 &&
            data.map((x, i) => {
              const p = (x.jumlah / total) * 100;
              const el = (
                <circle
                  key={x.tahun}
                  cx="21"
                  cy="21"
                  r={R}
                  fill="none"
                  stroke={warnaTahun(i)}
                  strokeWidth="6"
                  strokeDasharray={`${p} ${100 - p}`}
                  strokeDashoffset={offset}
                />
              );
              offset -= p;
              return el;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="angka text-2xl font-bold tracking-tight">{total}</span>
          <span className="text-xs text-muted-foreground">data</span>
        </div>
      </button>

      {buka && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setBuka(false)}
        >
          <div
            className="w-full max-w-md rounded-lg border border-border bg-card p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-headline text-lg font-semibold">Info database</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {data.length} sheet · {total} baris data
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBuka(false)}
                className="rounded px-2 text-muted-foreground hover:text-foreground"
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid gap-2">
              <div className="flex items-center justify-between rounded-md bg-secondary px-3 py-2">
                <span className="text-xs text-muted-foreground">Status Sheets</span>
                <span className={`text-xs font-semibold ${kesehatan.sheets === "terhubung" ? "text-emerald-600" : "text-destructive"}`}>
                  {kesehatan.sheets}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-secondary px-3 py-2">
                <span className="text-xs text-muted-foreground">Sheet tahun</span>
                <span className="angka text-xs font-semibold">{kesehatan.jumlahTahun}</span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-secondary px-3 py-2">
                <span className="text-xs text-muted-foreground">Sheet rusak</span>
                <span className={`angka text-xs font-semibold ${kesehatan.sheetRusak === 0 ? "text-emerald-600" : "text-destructive"}`}>
                  {kesehatan.sheetRusak}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-secondary px-3 py-2">
                <span className="text-xs text-muted-foreground">Data terhapus</span>
                <span className="angka text-xs font-semibold">{kesehatan.terhapus}</span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-secondary px-3 py-2">
                <span className="text-xs text-muted-foreground">Log tercatat</span>
                <span className="angka text-xs font-semibold">{kesehatan.log}</span>
              </div>
              {kesehatan.pesan && (
                <p className="text-xs text-destructive">{kesehatan.pesan}</p>
              )}
            </div>

            <div className="mt-4 max-h-40 overflow-y-auto rounded-md border border-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-secondary text-muted-foreground">
                  <tr>
                    <th className="px-3 py-1.5 font-semibold">Sheet</th>
                    <th className="px-3 py-1.5 text-right font-semibold">Baris</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((x) => (
                    <tr key={x.tahun} className="border-t border-border">
                      <td className="angka px-3 py-1.5">{x.tahun}</td>
                      <td className="angka px-3 py-1.5 text-right">{x.jumlah}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

