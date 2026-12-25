/** Uji konversi nomor HP ke tautan WhatsApp. */
import { nomorWa, tautanWa } from "../lib/hp";

function cek(masuk: string, harap: string | null) {
  const dapat = nomorWa(masuk);
  if (dapat !== harap) {
    console.error(`GAGAL: "${masuk}" → ${dapat}, harusnya ${harap}`);
    process.exit(1);
  }
}

cek("081234567890", "6281234567890");
cek("0812-3456-7890", "6281234567890");
cek("+62 812 3456 7890", "6281234567890");
cek("6281234567890", "6281234567890");
cek("81234567890", "6281234567890");
cek("", null);
cek("-", null);
cek("12345", null);

if (tautanWa("081234567890") !== "https://wa.me/6281234567890") {
  console.error("GAGAL: tautanWa");
  process.exit(1);
}
console.log("Semua kasus nomor HP lolos.");
