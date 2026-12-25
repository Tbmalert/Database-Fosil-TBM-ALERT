# Design: Website Database Anak

## 1. Prinsip
- Sederhana untuk pengguna awam: satu halaman, satu tugas.
- Utamakan HP.
- Label berbahasa Indonesia yang jelas, bukan hanya ikon.
- Sembunyikan menu yang tidak boleh diakses peran tersebut.

## 2. Gaya visual
| Token | Nilai | Dipakai untuk |
|---|---|---|
| Hitam | `#000000` | Header, navigasi, teks |
| Oranye | `#ED5D3A` | Tombol utama (teks hitam), tahun aktif |
| Oranye tua | `#B93F1F` | Tautan dan teks oranye di latar putih |
| Putih | `#FFFFFF` | Latar isi |
| Garis | `#D9D9D9` | Pemisah baris |
| Bahaya | `#A8261D` | Hapus (tombol bergaris, selalu berlabel) |

- Header dan navigasi hitam, area data tetap putih agar mudah dibaca.
- Oranye hanya untuk yang bisa diklik atau sedang dipilih.
- Jangan pakai teks putih di atas oranye, atau teks kecil `#ED5D3A` di atas putih. Kontrasnya kurang.

- Font: Source Sans 3, cadangan `system-ui, sans-serif`. Teks isi 16px.
- Radius 8px, jarak kelipatan 4px, area sentuh minimal 44px.
- Komponen: Tailwind CSS + shadcn/ui.

## 3. Peta halaman
| Rute | Isi | Akses |
|---|---|---|
| `/login` | Form login | Publik |
| `/` | Dashboard | Semua peran |
| `/data/[tahun]` | Daftar per tahun | Semua peran |
| `/data/[tahun]/[id]` | Detail | Semua peran |
| `/data/[tahun]/tambah` | Form tambah | Admin ke atas |
| `/data/[tahun]/[id]/edit` | Form edit | Admin ke atas |
| `/akun` | Kelola akun | Super admin |
| `/profil` | Ganti password | Semua peran |

## 4. Tata letak
- **Desktop:** sidebar kiri (Dashboard, Data, Akun, Profil).
- **HP:** navigasi bawah. Tabel berubah menjadi daftar kartu.

## 5. Layar utama
**Login:** nama organisasi, username/nomor HP, password, tombol lihat password, tombol "Masuk". Pesan gagal: "Username atau password salah".

**Dashboard:** kartu total data dan jumlah tahun, lalu daftar tahun beserta jumlahnya yang bisa diklik.

**Daftar data:** pilihan tahun, kotak cari, tombol "Tambah" dan "Ekspor", tabel (Nama, Kota, Pekerjaan, No HP).

**Form:** satu kolom, tombol "Simpan" dan "Batal". Kesalahan tampil di bawah kolom terkait.

**Kelola akun:** daftar akun (nama, username, peran, status) dengan aksi ubah peran, reset password, nonaktifkan.

## 6. Kondisi khusus
| Kondisi | Tampilan |
|---|---|
| Memuat | Skeleton |
| Kosong | "Belum ada data di tahun ini" |
| Gagal | "Data gagal dimuat" + tombol "Coba lagi" |
| Data sudah berubah | "Data ini sudah diubah orang lain. Muat ulang." |
| Hapus | Dialog konfirmasi yang menyebut nama |
| Berhasil | Notifikasi singkat |
