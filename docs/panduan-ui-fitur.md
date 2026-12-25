# Panduan UI/UX dan Fitur Lanjutan

Disusun dari PRD, design.md, dan arsitektur.md, bukan dari tampilan web yang sudah jadi. Bagian yang sudah ada bisa dilewati.

## 1. Arah desain
Website ini buku induk anggota. Orang membukanya untuk satu hal: menemukan seseorang, lalu menghubungi atau memperbarui datanya. Cari nama harus jadi hal termudah di setiap layar.

Satu ciri khas saja: **deretan tahun 2007–2026** sebagai navigasi utama, seperti pembatas buku, dengan jumlah orang di tiap tahun. Selebihnya dibuat tenang.

## 2. Gaya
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
- Font: Source Sans 3. Teks 16px, judul 24px, keterangan 14px. Angka pakai `tabular-nums`.
- Daftar memakai baris bergaris, bukan deretan kartu.
- Radius 6px untuk tombol dan input. Bayangan hanya untuk dialog.

## 3. Hindari
- Gradien, efek kaca, emoji sebagai ikon.
- Kartu statistik besar yang tidak bisa diklik.
- Animasi masuk di setiap bagian.
- Sapaan seperti "Selamat datang kembali! 👋".
- Label huruf kapital semua.

## 4. Tata letak daftar (HP)
```
[ Cari nama...                ]
2024  2025  [2026]  →geser
26 orang                 Tambah
------------------------------
Nama Lengkap                WA
Kota, pekerjaan
------------------------------
```

## 5. Aturan UX
- Tombol menyebut aksinya: "Simpan perubahan", "Hapus Budi". Bukan "OK" atau "Submit".
- Pesan error menyebut cara memperbaiki: "No HP hanya boleh angka".
- Isian form tidak hilang kalau gagal simpan.
- Tombol simpan nonaktif selama proses, agar data tidak dobel.
- Peringatkan saat keluar dari form yang belum disimpan.
- Kembali dari detail, pencarian dan posisi gulir tetap.
- Kontras teks cukup, fokus keyboard terlihat, area sentuh minimal 44px.

## 6. Fitur tambahan
### Tahap 1: paling terasa, mudah dibuat
| Fitur | Keterangan | Akses |
|---|---|---|
| Cari di semua tahun | Tidak perlu tahu tahunnya dulu | Semua |
| Tombol WhatsApp | Tautan `wa.me`, nomor `08` diubah ke `628` | Semua |
| Ulang tahun bulan ini | Daftar di dashboard | Semua |
| Data belum lengkap | Filter, misalnya tanpa No HP | Admin ke atas |
| Peringatan nama ganda | Muncul saat menambah data | Admin ke atas |

### Tahap 2: keamanan data
| Fitur | Keterangan | Akses |
|---|---|---|
| Sampah | Data terhapus dipindah ke sheet `Terhapus`, bisa dipulihkan | Admin ke atas |
| Riwayat perubahan | Sheet `Log`: waktu, pengguna, aksi, ID | Super admin |

Sampah penting karena admin boleh menghapus.

### Tahap 3: kalau memang diminta
- Cetak daftar per tahun.
- Pasang ke layar utama HP (PWA, tanpa mode offline agar data tidak tersimpan di HP).

### Tidak disarankan
Grafik, notifikasi otomatis, pesan massal, dan unggah foto. Semuanya menambah hal yang bisa rusak tanpa ada yang merawat.

## 7. Cara mengerjakan
Kerjakan satu fitur per satu, uji dengan data palsu, lalu deploy. Perbarui PRD dan panduan pengguna setelahnya.
