# PRD: Website Database Anak (2007–2026)

## 1. Latar belakang
Organisasi menyimpan data anak di satu Google Spreadsheet, satu sheet per tahun (sekitar 25 orang per tahun, total ±500). Dibutuhkan website berlogin untuk melihat dan mengelola data tersebut. Pengelolanya bukan orang teknis, dan tidak ada maintenance rutin.

## 2. Tujuan
- Data bisa dilihat, dicari, ditambah, diedit, dan dihapus lewat web.
- Spreadsheet tetap menjadi satu-satunya sumber data.
- Akses hanya untuk pengguna yang login.
- Biaya bulanan Rp0 (selama masih dalam batas paket gratis).

## 3. Peran
| Fitur | Super admin | Admin | Viewer |
|---|---|---|---|
| Lihat dan cari data | Ya | Ya | Ya |
| Lihat telepon dan alamat | Ya | Ya | Ya |
| Tambah dan edit data | Ya | Ya | Tidak |
| Hapus data | Ya | Ya | Tidak |
| Ekspor | Ya | Ya | Tidak |
| Kelola akun | Ya | Tidak | Tidak |

## 4. Fitur
1. **Login** dengan username (atau nomor HP) dan password, serta logout.
2. **Dashboard:** total data, jumlah per tahun.
3. **Daftar data:** pilih tahun, cari berdasarkan nama, urutkan.
4. **Detail, tambah, edit, hapus**, dengan konfirmasi sebelum hapus.
5. **Kelola akun:** buat akun, ubah peran, reset password, nonaktifkan. Semuanya dilakukan dari website, tanpa membuka Firebase Console.
6. **Ganti password sendiri.**

## 5. Aturan data
| Kolom | Wajib | Format |
|---|---|---|
| ID | Ya (otomatis) | Contoh `2007-k3f9` |
| Nama | Ya | Teks |
| No HP | Tidak | Teks, angka 0 di depan dipertahankan |
| Alamat | Tidak | Teks |
| Kota | Tidak | Teks |
| Tanggal Lahir | Tidak | `YYYY-MM-DD` |
| Pekerjaan | Tidak | Teks |

Kolom ini masih asumsi dan perlu dicocokkan dengan spreadsheet asli.

## 6. Kebutuhan non-fungsional
- Nyaman dipakai di HP.
- Bahasa Indonesia.
- Daftar satu tahun tampil dalam waktu sekitar 3 detik.
- Data pribadi tidak pernah bisa diakses tanpa login.
- Mematuhi UU PDP, termasuk persetujuan orang tua/wali untuk data anak di bawah umur.

## 7. Di luar cakupan (versi 1)
Pendaftaran mandiri, login Google, OTP SMS, unggah foto, impor massal lewat web, dan notifikasi.

## 8. Kriteria selesai
- Data yang ditambah atau diubah di web muncul di sheet tahun yang benar.
- Perubahan di spreadsheet terlihat di web setelah halaman dimuat ulang.
- Viewer bisa membaca semua data tetapi tidak bisa menambah, mengubah, atau menghapus, termasuk lewat pemanggilan API langsung.
- Sheet baru bernama `2027` muncul otomatis di pilihan tahun.
- Klien menerima akun-akun layanan dan panduan singkat.

## 9. Pertanyaan terbuka
- Apa saja kolom asli di spreadsheet?
- Apakah viewer perlu bisa mengekspor data?
