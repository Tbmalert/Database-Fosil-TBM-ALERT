/** Uji baca data dari sheet tahun dengan header di baris 6. */
import { bacaTahun, daftarTahun, bacaBanyakTahun } from "../lib/sheets";

async function main() {
  const tahun = await daftarTahun();
  console.log("Tahun:", tahun.join(", "));
  const data = await bacaTahun("2022");
  console.log("2022:", data.length, "anggota");
  console.log("Contoh pertama:", JSON.stringify(data[0], null, 1).slice(0, 400));
  const banyak = await bacaBanyakTahun(["2021", "2007"]);
  console.log("2021:", banyak.get("2021")?.length, "| 2007:", banyak.get("2007")?.length);
}
main().catch((e) => {
  console.error("Gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
