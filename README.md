# Database Fosil TBM ALERT

Website untuk melihat dan mengelola database anggota TBM ALERT. Data tetap di satu Google Spreadsheet (satu sheet per tahun). Web hanya perantara.

- Next.js 15 (App Router, TypeScript), Tailwind, komponen ala shadcn/ui
- Firebase Authentication (login) + Admin SDK (kelola akun, sesi)
- Google Sheets API (baca/tulis)
- Zod (validasi)
- Deploy: Vercel

## Peran

| Peran | Lihat | Tambah/Edit/Hapus | Ekspor | Kelola akun |
|---|---|---|---|---|
| `viewer` | Ya | Tidak | Tidak | Tidak |
| `admin` | Ya | Ya | Ya | Tidak |
| `superadmin` | Ya | Ya | Ya | Ya |

Peran disimpan di custom claim Firebase (`peran`). Akun tanpa peran ditolak.

## Struktur data (spreadsheet)

- Satu sheet per tahun, nama `2007`…`2026`. Sheet bernama bukan 4 digit diabaikan.
- Baris 1 (header) wajib persis:

```
ID | Nama Lengkap | Nama Panggilan | Jenis Kelamin | Divisi/Jabatan Terakhir |
Tempat Lahir | Tanggal Lahir | Nomor ALERT | Nomor HP | Email | ID Line |
Instagram | Alamat Asal | Alamat Saat Ini | Homebase coas saat ini | Kesibukan Saat ini
```

- Kalau header tidak sama, sistem **tidak menulis apa pun** dan menampilkan pesan berisi nama sheet.
- Dua sheet bantu dibuat otomatis saat pertama dipakai: **`Terhapus`** (arsip baris yang dihapus) dan **`Log`** (aktivitas tambah/ubah/hapus/pulihkan). Jangan ubah header keduanya.
- `ID` dibuat server, format `2022-ab12`. Baris tanpa ID diberi ID saat pertama dibaca.
- Semua tulis memakai `RAW` (nol di depan No HP aman, isi tidak dijalankan sebagai rumus).
- Edit memakai pemeriksaan isi lama; jika sudah diubah orang lain → 409, minta muat ulang.

## Struktur folder

```
app/
  (app)/            halaman setelah login (dashboard, data, akun, profil)
  api/              API: session, tahun, data, ekspor, akun
  login/            halaman login
components/         komponen UI + form
lib/                auth.ts, sheets.ts, roles.ts, schema.ts, data.ts, akun.ts,
                    firebase-admin.ts, firebase-client.ts
scripts/            skrip sekali jalan (superadmin, spreadsheet tiruan, uji)
docs/               PRD, design, arsitektur, panduan, Apps Script backup
middleware.ts       cek cookie (verifikasi asli di server)
```

## Environment variables

Salin `.env.example` → `.env.local` (lokal) atau isi di Vercel (produksi).

| Nama | Isi |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | dari Firebase Project settings → Web app |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | idem |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | idem |
| `FIREBASE_CLIENT_EMAIL` | service account Firebase (`firebase-admin.json`) |
| `FIREBASE_PRIVATE_KEY` | private key service account Firebase (baris baru sebagai `\n`) |
| `SHEETS_CLIENT_EMAIL` | service account Google Sheets |
| `SHEETS_PRIVATE_KEY` | private key service account Google Sheets (`\n`) |
| `SPREADSHEET_ID` | ID spreadsheet (bagian antara `/d/` dan `/edit`) |

Opsional lokal: `SERVICE_ACCOUNT_PATH=./service-account.json` — dipakai jika `SHEETS_PRIVATE_KEY` kosong.

Kunci privat jangan pernah di-commit. `.gitignore` sudah memblokir `.env*` dan `*.json` kunci.

## Menjalankan lokal

```sh
npm install
cp .env.example .env.local   # isi semua nilai
npm run dev                  # http://localhost:3000
```

Buat akun super admin pertama:

```sh
npm run buat:superadmin -- <username> <password>
```

Login memakai username (bukan email). Username dipetakan ke `<username>@alert.local`. Nomor HP juga bisa (dipetakan ke `hp-08...`).

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | server lokal |
| `npm run build` | build produksi |
| `npm run buat:superadmin -- <u> <p>` | buat/atur akun superadmin |
| `npm run buat:tiruan` | buat spreadsheet tiruan 2007–2026 berisi data palsu |
| `npm run isi:palsu -- 2022` | isi ulang satu sheet tiruan dengan data palsu |
| `npm run hapus:sheet -- 2027` | hapus satu sheet |
| `npm run uji:baca` | uji baca semua tahun |
| `npm run uji:tulis` | uji tambah/edit/bentrok/hapus |
| `npm run uji:tanpa-id` | uji baris tanpa ID diberi ID otomatis |
| `npm run uji:firebase` | uji Admin SDK + claim |

**Jangan pernah memakai data asli untuk pengujian.** Semua skrip uji memakai data fiktif.

## Keamanan

- Cookie sesi `HttpOnly`, `Secure` (produksi), `SameSite=Lax`, umur 5 hari.
- Setiap halaman dan API memverifikasi cookie + peran di server (bukan hanya middleware).
- Verifikasi memakai `checkRevoked=true`: ubah peran, reset password, atau nonaktifkan akun langsung mematikan sesi.
- Browser tidak pernah mengakses Google Sheets; semua lewat server.
- Pendaftaran mandiri dimatikan di Firebase; akun hanya dibuat super admin.
- Lupa password: super admin reset dari `/akun` (email internal tidak bisa menerima surat).

## Pasang di HP (PWA)
Buka alamat website di browser HP → menu browser → **Tambahkan ke layar utama**. Mode offline sengaja tidak diaktifkan agar data tidak tersimpan di perangkat.

## Backup bulanan

Lihat `docs/backup-apps-script.gs` dan panduan pengguna. Menyalin spreadsheet ke folder Drive, menyimpan 12 salinan terakhir.

## Deploy ke Vercel

1. Push ke GitHub.
2. `vercel.com` → **Add New → Project** → pilih repo.
3. Framework terdeteksi Next.js; jangan ubah build command.
4. **Environment Variables** → isi semua variabel tabel di atas (Production + Preview).
   - Untuk kunci privat, tempel isi `private_key` apa adanya dengan `\n` (satu baris). Cara aman: `node -e "console.log(JSON.stringify(require('./service-account.json').private_key).slice(1,-1))"` lalu salin hasilnya.
5. **Deploy**.
6. Buka domain Vercel → login dengan akun superadmin.

## Kalau ada masalah

| Gejala | Penyebab umum |
|---|---|
| "Sheet ... judul kolomnya tidak sesuai format" | urutan/typo header di baris 1 sheet itu |
| "SPREADSHEET_ID belum diisi" | env belum diset / salah nama |
| Login selalu gagal | provider Email/Password belum aktif, atau akun tanpa peran |
| "Data ini sudah diubah orang lain" | orang lain mengedit baris yang sama; muat ulang |
| Redirect berputar | hapus cookie situs, login ulang |
| 429 dari Google | kuota Sheets; sistem mencoba ulang otomatis beberapa kali |
