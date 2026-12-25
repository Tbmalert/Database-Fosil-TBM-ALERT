/** Generator data fiktif untuk pengujian (tidak memakai data asli). */

const namaDepan = ["Ayu", "Bima", "Citra", "Dimas", "Eka", "Fajar", "Gita", "Hana", "Iqbal", "Joko", "Kartika", "Lutfi", "Maya", "Nanda", "Oscar", "Putri", "Rizki", "Sari", "Tegar", "Umar"];
const namaBelakang = ["Pratama", "Wijaya", "Saputra", "Nugroho", "Anggraini", "Lestari", "Mahendra", "Kusuma", "Ramadhani", "Hidayat"];
const kota = ["Yogyakarta", "Solo", "Semarang", "Magelang", "Klaten", "Bantul", "Sleman", "Purworejo", "Temanggung", "Boyolali"];
const divisi = ["Anggota Divisi Kegiatan", "Anggota Divisi Obat", "Anggota Divisi Logistik", "Humas", "Danus", "Bendahara", "Sekretaris", "Wabos"];
const kesibukan = ["Mahasiswa", "Perawat", "Dokter Muda", "Bekerja", "Wirausaha"];

function pad(n: number, len = 2) {
  return String(n).padStart(len, "0");
}

/** 20 baris data fiktif untuk tahun tertentu. */
export function dataFiktif(tahun: string): (string | number)[][] {
  const baris: (string | number)[][] = [];
  for (let i = 1; i <= 20; i++) {
    const d = namaDepan[(i * 7) % namaDepan.length];
    const b = namaBelakang[(i * 3) % namaBelakang.length];
    baris.push([
      `${tahun}-${d.toLowerCase().slice(0, 1)}${b.toLowerCase().slice(0, 1)}${pad(i, 2)}`,
      `${d} ${b}`,
      d,
      i % 2 === 0 ? "Perempuan" : "Laki Laki",
      divisi[i % divisi.length],
      kota[i % kota.length],
      `${pad((i % 27) + 1)}-${pad((i % 12) + 1)}-${Number(tahun) - 3}`,
      `${tahun}/${pad(2000 + (i % 30), 3)}/${pad(i, 2)}`,
      `08${pad(1000000000 + i * 137, 10)}`,
      `${d.toLowerCase()}.${b.toLowerCase()}@contoh.id`,
      `${d.toLowerCase()}${i}`,
      `@${d.toLowerCase()}_${b.toLowerCase()}`,
      `Jl. Contoh No. ${i}, ${kota[i % kota.length]}`,
      kota[i % kota.length],
      i % 3 === 0 ? "-" : kota[(i + 3) % kota.length],
      kesibukan[i % kesibukan.length],
    ]);
  }
  return baris;
}
