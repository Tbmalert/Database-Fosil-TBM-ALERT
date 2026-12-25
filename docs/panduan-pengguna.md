# Panduan Pengguna — Database Fosil TBM ALERT

## Masuk
1. Buka alamat website.
2. Isi **username** (bukan email) dan password.
3. Klik **Masuk**.

Lupa password? Hubungi super admin. Password tidak bisa direset sendiri lewat email.

## Melihat data
1. Di **Dashboard**, lihat total data, jumlah per tahun, dan **ulang tahun bulan ini**.
2. Cari orang di **semua tahun** sekaligus: ketik nama di kotak cari, klik **Cari**. Hasil dikelompokkan per tahun.
3. Untuk satu tahun: klik tahunnya (misalnya **2022**), lalu ketik nama di kotak **Cari nama**.
4. Pilih urutan: **Nama A–Z**, **Nama Z–A**, atau **ID**.
5. Klik nama untuk melihat detail lengkap.
6. Tombol **WA** di tiap baris membuka WhatsApp nomor orang itu.
7. Admin: tautan **Tanpa No HP** menyaring data yang belum punya nomor HP.

## Menambah data (admin)
1. Buka tahun yang dituju → klik **Tambah**.
2. Isi minimal **Nama Lengkap**. Kolom lain boleh kosong.
3. Klik **Simpan**. Data langsung masuk ke sheet tahun itu.
4. Bila nama yang sama sudah ada di tahun mana pun, muncul peringatan beserta daftarnya. Klik **Tetap simpan** bila memang orang berbeda, atau **Batal**.

ID dibuat otomatis. Jangan mengubah ID di spreadsheet.

## Mengubah data (admin)
1. Buka detail orangnya → klik **Edit**.
2. Ubah isian → **Simpan**.

Kalau muncul **"Data ini sudah diubah orang lain. Muat ulang."** berarti orang lain menyimpan perubahan lebih dulu. Muat ulang halaman, lihat isi terbaru, lalu edit lagi.

## Menghapus data (admin)
1. Buka detail → klik **Hapus**.
2. Periksa nama di dialog, lalu **Ya, hapus**.

Data dipindah ke sheet **Terhapus** di spreadsheet. Salah hapus? Buka menu **Terhapus** → klik **Pulihkan** pada baris itu; data kembali ke tahun asalnya.

## Log aktivitas (super admin)
Menu **Log** mencatat dua jenis aktivitas, dipisah dengan tab **Semua / Data / Akses**:
- **Data**: siapa menambah, mengubah, menghapus, atau memulihkan data, beserta waktu dan nama orangnya.
- **Akses**: siapa login, login gagal (misalnya password salah, bisa dipakai mendeteksi coba-coba), dan logout.

## Ekspor (admin)
Di halaman tahun, klik **Ekspor** untuk mengunduh CSV. Buka dengan Google Sheets agar angka 0 di depan nomor HP tetap utuh.

## Cetak daftar
Di halaman tahun, klik **Cetak** (atau Ctrl+P). Yang tercetak hanya judul tahun dan daftar orangnya; menu dan kotak cari tidak ikut.

## Kelola akun (super admin)
Halaman **Akun**:
- **Buat akun**: isi username, password (minimal 8), pilih peran.
- **Ubah peran**: pilih dari daftar. Berlaku seketika; pengguna harus login ulang.
- **Reset password**: klik, masukkan password baru. Pengguna harus login ulang.
- **Nonaktifkan**: akun tidak bisa login. Klik **Aktifkan** untuk memulihkan.

## Ganti password sendiri
Buka **Profil** → isi password lama, password baru (minimal 8), ulangi → **Simpan password**. Kamu akan diminta login ulang.

## Catatan penting
- Perubahan langsung terjadi di spreadsheet. Jangan mengedit header (baris 1) sheet; web akan menolak menulis.
- Menambah sheet tahun baru: duplikat sheet lama, ganti namanya jadi 4 digit (misalnya `2027`), kosongkan isinya. Tahun baru otomatis muncul di web.
- Backup otomatis berjalan setiap tanggal 1 (disiapkan oleh pengelola). Minta super admin bila perlu memulihkan data.
- Jangan bagikan password. Satu akun untuk satu orang.
