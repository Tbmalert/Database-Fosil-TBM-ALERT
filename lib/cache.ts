/**
 * lib/cache.ts - cache sederhana in-memory ber-TTL untuk hasil baca Sheets.
 * Mencegah pencarian berulang menghabiskan kuota Google Sheets API
 * (300 read/menit). Dibersihkan saat ada tulis data.
 */
type Entri = { nilai: unknown; kedaluwarsa: number };
const cache = new Map<string, Entri>();

/** Ambil nilai dari cache; kosong/expired → undefined. */
export function ambilCache<T>(kunci: string): T | undefined {
  const e = cache.get(kunci);
  if (!e) return undefined;
  if (Date.now() > e.kedaluwarsa) {
    cache.delete(kunci);
    return undefined;
  }
  return e.nilai as T;
}

/** Simpan nilai dengan masa berlaku (default 60 detik). */
export function simpanCache(kunci: string, nilai: unknown, ttlMs = 60_000): void {
  cache.set(kunci, { nilai, kedaluwarsa: Date.now() + ttlMs });
}

/** Bersihkan seluruh cache — dipanggil setelah ada tulis ke spreadsheet. */
export function bersihkanCache(): void {
  cache.clear();
}
