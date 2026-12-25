/**
 * Uji baca spreadsheet tiruan: daftar tahun + 1 baris sampel.
 */
import { daftarTahun, bacaTahun } from "../lib/sheets";

async function main() {
  const tahun = await daftarTahun();
  console.log("Tahun:", tahun.join(", "), `(${tahun.length})`);
  const data = await bacaTahun("2022");
  console.log("2022:", data.length, "baris");
  console.log("Contoh:", data[0]);
  const cekHeader = await bacaTahun("2007");
  console.log("2007:", cekHeader.length, "baris");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
