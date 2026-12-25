/** Baca bulan & hari dari Tanggal Lahir yang formatnya campur. */

const BULAN: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6,
  jul: 7, agu: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12,
};

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** Bulan berjalan menurut Waktu Indonesia Barat. */
export function bulanSekarangJakarta(): number {
  return Number(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", month: "numeric" }).format(new Date()));
}

export function namaBulan(bulan: number): string {
  return NAMA_BULAN[bulan - 1] ?? "";
}

const MAKS_HARI = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const sah = (hari: number, bulan: number) =>
  hari >= 1 && bulan >= 1 && bulan <= 12 && hari <= MAKS_HARI[bulan - 1];

/**
 * "7 April 2003", "28 Sept 2003", "5 november 2003",
 * "01-02-2019", "2022-05-05" → {hari, bulan}. Selain itu null.
 */
export function uraiTanggal(teks: string): { hari: number; bulan: number } | null {
  const s = teks.trim();
  if (!s) return null;

  // 2022-05-05 / 2022/5/5
  let m = s.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (m) {
    const hari = Number(m[3]);
    const bulan = Number(m[2]);
    return sah(hari, bulan) ? { hari, bulan } : null;
  }

  // 7 April 2003 / 28 Sept 2003
  m = s.match(/(\d{1,2})\s+([A-Za-z]{3,})/);
  if (m) {
    const bulan = BULAN[m[2].slice(0, 3).toLowerCase()];
    const hari = Number(m[1]);
    if (bulan && sah(hari, bulan)) return { hari, bulan };
  }

  // 01-02-2019 (tanggal dulu)
  m = s.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (m) {
    const hari = Number(m[1]);
    const bulan = Number(m[2]);
    return sah(hari, bulan) ? { hari, bulan } : null;
  }

  return null;
}
