/** Nomor HP Indonesia → tautan WhatsApp. */

/** "0812-3456-789" → "628123456789". Nomor tak wajar → null. */
export function nomorWa(hp: string | undefined | null): string | null {
  const angka = String(hp ?? "").replace(/\D/g, "");
  if (!angka) return null;
  let n = angka;
  if (n.startsWith("0")) n = "62" + n.slice(1);
  else if (n.startsWith("8")) n = "62" + n;
  else if (!n.startsWith("62")) return null;
  return n.length >= 10 && n.length <= 15 ? n : null;
}

/** Tautan wa.me, atau null bila nomor tidak bisa dipakai. */
export function tautanWa(hp: string): string | null {
  const n = nomorWa(hp);
  return n ? `https://wa.me/${n}` : null;
}
