/** Uji pembacaan Tanggal Lahir format campur. */
import { uraiTanggal } from "../lib/tanggal";

const kasus: [string, { hari: number; bulan: number } | null][] = [
  ["7 April 2003", { hari: 7, bulan: 4 }],
  ["28 Sept 2003", { hari: 28, bulan: 9 }],
  ["5 november 2003", { hari: 5, bulan: 11 }],
  ["27 Desemeber 2003", { hari: 27, bulan: 12 }],
  ["1 Juli 2004", { hari: 1, bulan: 7 }],
  ["01-02-2019", { hari: 1, bulan: 2 }],
  ["2022-05-05", { hari: 5, bulan: 5 }],
  ["", null],
  ["-", null],
  ["Banyumas, 19 Mei 2004", { hari: 19, bulan: 5 }],
  ["31 Februari 2000", null],
  ["tidak tahu", null],
];

let gagal = 0;
for (const [masuk, harap] of kasus) {
  const dapat = uraiTanggal(masuk);
  const sama = JSON.stringify(dapat) === JSON.stringify(harap);
  if (!sama) {
    gagal++;
    console.error(`GAGAL: "${masuk}" → ${JSON.stringify(dapat)}, harusnya ${JSON.stringify(harap)}`);
  }
}
if (gagal) process.exit(1);
console.log(`${kasus.length} kasus tanggal lolos.`);
