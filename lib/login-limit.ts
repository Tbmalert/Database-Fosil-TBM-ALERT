/**
 * Rate limit login sederhana di memori: per kunci (login/email),
 * N gagal → tolak dengan 429 sampai jeda lewat. Env:
 *   LOGIN_LIMIT_MAX   (default 5)
 *   LOGIN_LIMIT_WINDOW_MS (default 60_000 = 1 menit)
 * Satu proses Next.js = satu peta (cukup untuk single-instance).
 */
const MAX = Number(process.env.LOGIN_LIMIT_MAX ?? 5);
const WINDOW_MS = Number(process.env.LOGIN_LIMIT_WINDOW_MS ?? 60_000);

type Entri = { gagal: number; mulai: number };
const peta = new Map<string, Entri>();

function bersihkan(sekarang: number) {
  if (peta.size < 1000) return;
  for (const [k, v] of peta) if (sekarang - v.mulai > WINDOW_MS) peta.delete(k);
}

/** Catat kegagalan login untuk kunci. */
export function catatGagal(kunci: string) {
  const sekarang = Date.now();
  bersihkan(sekarang);
  const e = peta.get(kunci);
  if (!e || sekarang - e.mulai > WINDOW_MS) {
    peta.set(kunci, { gagal: 1, mulai: sekarang });
  } else {
    e.gagal += 1;
  }
}

/** Sisa detik tunggu (0 = boleh coba lagi). */
export function sisaTunggu(kunci: string): number {
  const e = peta.get(kunci);
  if (!e) return 0;
  const sekarang = Date.now();
  if (sekarang - e.mulai > WINDOW_MS) {
    peta.delete(kunci);
    return 0;
  }
  if (e.gagal < MAX) return 0;
  return Math.ceil((e.mulai + WINDOW_MS - sekarang) / 1000);
}

/** Reset kunci setelah login sukses. */
export function resetKunci(kunci: string) {
  peta.delete(kunci);
}
