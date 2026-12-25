# Arsitektur: Website Database Anak

## 1. Gambaran

```mermaid
flowchart TD
  U[Browser] -->|HTTPS| N[Next.js di Vercel]
  U -->|login| A[Firebase Auth]
  N -->|verifikasi sesi, kelola akun| A
  N -->|service account| S[Google Sheets]
  G[Apps Script bulanan] --> S
  G --> B[Salinan di Drive]
```

Browser tidak pernah mengakses Google Sheets langsung. Semua lewat server.

## 2. Teknologi
Next.js (App Router, TypeScript), Tailwind + shadcn/ui, Firebase Auth + Admin SDK, `googleapis`, dan Zod untuk validasi.

## 3. Autentikasi
1. Username diubah menjadi email internal, misalnya `budi@app.local`.
2. Browser login ke Firebase, lalu mengirim ID token ke `/api/session`.
3. Server membuat cookie sesi (`HttpOnly`, `Secure`, `SameSite=Lax`).
4. Setiap halaman dan API memverifikasi cookie (dengan cek pencabutan) dan peran.

- Peran disimpan sebagai custom claim: `superadmin`, `admin`, `viewer`.
- Akun tanpa peran ditolak.
- Pendaftaran mandiri dimatikan di Firebase Console.
- Akun super admin pertama dibuat dengan skrip sekali jalan.
- Lupa password di-reset oleh super admin, karena email internal tidak bisa menerima pesan.
- Ubah peran atau nonaktifkan akun langsung mencabut sesinya.

## 4. Struktur spreadsheet
- Satu sheet per tahun, dengan nama `2007` sampai `2026`.
- Baris 1 dikunci: `ID | Nama | No HP | Alamat | Kota | Tanggal Lahir | Pekerjaan`
- Sheet dengan nama selain empat digit diabaikan.

## 5. API
| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/tahun` | Semua peran |
| GET | `/api/data/[tahun]` | Semua peran |
| POST | `/api/data/[tahun]` | Admin ke atas |
| PATCH | `/api/data/[tahun]/[id]` | Admin ke atas |
| DELETE | `/api/data/[tahun]/[id]` | Admin ke atas |
| GET | `/api/ekspor` | Admin ke atas |
| GET, POST, PATCH | `/api/akun` | Super admin |
| POST, DELETE | `/api/session` | Publik (login) |
| POST | `/api/keluar` | Semua peran (logout) |

## Log aktivitas
- Sheet `Log` baris 1: `Waktu | Oleh | Jenis | Aksi | Tahun | ID | Keterangan`.
- `Jenis` = `data` (tambah/edit/hapus/pulihkan) atau `akses` (login/login-gagal/login-ditolak/logout).
- Halaman `/log` (super admin) punya tab Semua / Data / Akses via query `?jenis=`.
- Login sukses/gagal/ditolak dicatat di `/api/session`; logout dicatat di `/api/keluar`.
- Baris lama (format 6 kolom tanpa `Jenis`) tetap tampil, jenisnya dianggap `data`.

## 6. Aturan akses ke Sheets
- Baca banyak sheet sekaligus dengan `values.batchGet`.
- Tulis dengan `valueInputOption=RAW`, supaya angka 0 tetap ada dan input tidak dijalankan sebagai rumus.
- Cari baris berdasarkan **ID tepat sebelum** mengedit atau menghapus.
- Saat edit, bandingkan isi lama. Jika sudah berbeda, tolak (kode 409). Ini mengurangi, tapi tidak menghilangkan, risiko bentrok.
- Baris tanpa ID (diketik manual) diberi ID otomatis oleh server.
- Judul kolom tidak sesuai: tampilkan pesan jelas berisi nama sheet-nya, jangan menulis apa pun.
- Tanpa cache. Jika kena batas kuota (429), coba lagi dengan jeda.

## 7. Struktur folder
```
app/        halaman dan API
components/ komponen UI
lib/        auth.ts, sheets.ts, roles.ts, schema.ts
scripts/    buat-superadmin.ts
```

## 8. Konfigurasi (Environment Variables di Vercel)
`NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `SHEETS_CLIENT_EMAIL`, `SHEETS_PRIVATE_KEY`, `SPREADSHEET_ID`

Kunci privat tidak boleh masuk ke GitHub.

## 9. Backup dan serah terima
- Apps Script dengan pemicu bulanan menyalin spreadsheet ke folder backup, menyimpan 12 salinan terakhir.
- Semua akun (Google, Firebase, Vercel, GitHub) memakai email organisasi.
- Minimal dua super admin.

## 10. Urutan pengerjaan
1. Rapikan sheet dan tambahkan kolom ID.
2. Siapkan Firebase dan service account.
3. Login dan peran.
4. Baca data.
5. Tambah, edit, hapus.
6. Kelola akun dan ekspor.
7. Uji dengan data palsu, pasang backup, serah terima.
