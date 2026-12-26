# AGENTS.md — Database Fosil TBM ALERT

Web untuk mengelola database anggota TBM ALERT. Data tetap di satu Google Spreadsheet (satu sheet per tahun); Next.js hanya perantara. Next.js 15 App Router + TypeScript, Tailwind + shadcn-style UI, Firebase Auth (login + custom claim peran), Google Sheets API, Zod.

## Dev environment

```sh
npm install
cp .env.example .env.local   # isi semua nilai (lihat tabel di README.md)
npm run dev                  # default port 3000; di mesin ini dipakai: npx next dev -p 3210
```

- `.env.local` wajib: `NEXT_PUBLIC_FIREBASE_*`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `SHEETS_CLIENT_EMAIL`, `SHEETS_PRIVATE_KEY`, `SPREADSHEET_ID`. Opsional: `SERVICE_ACCOUNT_PATH=./service-account.json`, `BACKUP_FOLDER_ID`.
- Kunci (*.json service account, oauth-client.json, oauth-token.json, .env*) **jangan pernah di-commit** — `.gitignore` memblokirnya.
- Spreadsheet asli jangan dipakai untuk uji. Gunakan `npm run buat:tiruan` (butuh `oauth-client.json` + `oauth-token.json`, flow OAuth localhost:3000) lalu arahkan `SPREADSHEET_ID` ke salinan tiruan.

## Build & test

```sh
npm run build        # produksi; harus lolos sebelum live
npm run lint         # butuh setup ESLint interaktif saat pertama
npx tsc --noEmit     # cek tipe

npm run uji:baca     # baca semua tahun (spreadsheet aktif di .env.local)
npm run uji:tulis    # tambah/edit/bentrok/hapus 1 baris fiktif (sheet 2022)
npm run uji:tanpa-id # baris tanpa ID diberi ID otomatis
npm run uji:firebase # Admin SDK + custom claim
npm run uji:hp       # normalisasi nomor HP (tanpa env)
npm run uji:tanggal  # format tanggal (tanpa env)
npm run uji:pulih    # fire drill: salin backup Drive → baca → hapus salinan (butuh BACKUP_FOLDER_ID)
```

Semua skrip `uji:*` dan `isi:palsu` butuh `--env-file=.env.local` (sudah ada di script). Data uji selalu fiktif.

## Konvensi

- **Bahasa**: seluruh UI, komentar, nama variabel, dan subject commit memakai **Indonesia**. Commit: Conventional Commits, subject Indonesia kalimat perintah (`feat(log): pisahkan jenis log`), lihat `docs/COMMIT_GUIDE.md`.
- **Struktur**: `app/(app)/` halaman setelah login, `app/api/` route handlers, `components/` UI, `lib/` logika (sheets, auth, roles, schema), `scripts/` sekali jalan, `docs/` PRD/arsitektur/panduan.
- **Auth**: cookie sesi `sesi` (HttpOnly, Secure di produksi, SameSite=Lax, 5 hari). Middleware hanya cek ada cookie; verifikasi asli (`checkRevoked=true`) di setiap halaman/API lewat `lib/auth.ts`. Peran: `superadmin` > `admin` > `viewer`, disimpan di custom claim Firebase `peran`.
- **Sheets**: satu sheet per tahun (nama 4 digit). `HEADER_ROW = 6`, `DATA_START_ROW = 7` (`lib/sheets.ts`). Header 16 kolom di `lib/schema.ts` `KOLOM`; header salah → tidak ada tulisan, muncul pesan. Semua tulis `RAW`. Edit pakai pemeriksaan isi lama (409 bila bentrok). Semua akses Sheets lewat `lib/sheets.ts` (satu-satunya jalur).
- **Client/server**: komponen client **tidak boleh** import `lib/data.ts` (googleapis/net) — pakai `lib/urutan.ts` (murni). `next.config.mjs`: `serverExternalPackages: ["googleapis"]`.
- **UI**: dark mode wajib — pakai token `bg-card`/`bg-secondary`/`text-muted-foreground`, bukan `bg-white`. `window` hanya di dalam event handler/effect, tidak di render path client. Logo `<Image>` pakai `priority` agar tampil lewat tunnel/lambat.
- **Error**: `SheetError(message, status)` dari `lib/sheets.ts`; API balas `Response.json({ pesan }, { status })`; halaman menangkap `SheetError` dan menampilkan pesan + tombol coba lagi.

## Pitfalls

- `app/(app)/loading.tsx` pernah menyebabkan halaman tak pernah hydrate (blank/Internal Server Error) — jangan dibuat ulang.
- ID di kolom A sheet tahun adalah urutan biasa (1, 2, …) **bukan** format `2022-ab12` (README lama salah di sini). Jangan ubah ID manual di spreadsheet.
- `pkill -f 'next dev'` bisa ikut menewaskan shell sesi ini — matikan lewat PID spesifik.
- Restart dev server tanpa bersih `.next/cache` bisa meninggalkan chunk basi → `TypeError: Cannot read properties of undefined (reading 'call')`. Hapus `.next` lalu jalankan ulang.
- `<img src="">` memicu console error Next.js — render hanya saat data sudah ada (lihat `components/qr-kartu.tsx`).
- Kuota Sheets 429: `retry()` di `lib/sheets.ts` sudah otomatis (3x, backoff). 403 quota exceeded = tunggu/cek kuota.
- Backup bulanan via Apps Script (`docs/backup-apps-script.gs`); folder backup: `BACKUP_FOLDER_ID` di `.env.local`. Uji pemulihan: `npm run uji:pulih` (salinan uji dibagikan otomatis ke service account lalu dihapus).
