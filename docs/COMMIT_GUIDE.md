# Panduan Commit Message

Berlaku untuk semua bahasa pemrograman dan jenis proyek. Berbasis [Conventional Commits 1.0.0](https://www.conventionalcommits.org/). Jika repositori sudah punya aturan sendiri, **ikuti aturan repositori**.

## Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

Hanya `type` dan `subject` yang wajib.

## Type

| Type | Kapan dipakai |
|---|---|
| `feat` | Fitur baru |
| `fix` | Perbaikan bug |
| `docs` | Hanya dokumentasi |
| `style` | Format kode, tanpa perubahan logika |
| `refactor` | Ubah struktur kode, bukan fitur atau bug |
| `perf` | Peningkatan performa |
| `test` | Menambah atau memperbaiki tes |
| `build` | Sistem build atau dependensi |
| `ci` | Konfigurasi CI/CD |
| `chore` | Pekerjaan rutin lain |
| `revert` | Membatalkan commit sebelumnya |

## Scope (opsional)

Bagian yang terdampak, misalnya `auth`, `api`, `ui`, `db`. Gunakan istilah yang konsisten di seluruh proyek.

## Subject

- Maksimal sekitar 50 karakter, batas keras 72.
- Kalimat perintah: `add`, bukan `added` atau `adds` (Indonesia: `tambah`, bukan `menambahkan`).
- Huruf kecil di awal, tanpa titik di akhir.
- Spesifik: sebutkan apa yang berubah.
- Pilih satu bahasa per repositori.

Tes cepat: *"Jika diterapkan, commit ini akan **\<subject\>**."*

## Body (opsional)

- Pisahkan dari subject dengan satu baris kosong.
- Jelaskan **mengapa** dan **dampaknya**. Detail "bagaimana" sudah terlihat di diff.
- Bungkus baris di sekitar 72 karakter.
- Wajib diisi jika alasan perubahan tidak jelas dari subject.

## Footer (opsional)

```
Closes #123
Refs #456
Co-authored-by: Nama <email@contoh.com>
```

## Breaking Change

Tambahkan `!` setelah type/scope, dan jelaskan di footer:

```
feat(api)!: change user ID format to UUID

BREAKING CHANGE: clients must treat user IDs as strings.
Integer IDs are no longer accepted.
```

## Contoh

**Sederhana**

```
docs: add installation steps to README
```

**Lengkap**

```
fix(auth): prevent logout when token refreshes

Parallel requests each triggered a refresh, so later requests
used a revoked token. Share a single pending refresh instead.

Closes #218
```

## Buruk vs Baik

| Buruk | Baik |
|---|---|
| `update` | `feat(cart): add coupon code input` |
| `fix bug` | `fix(upload): reject files larger than 10 MB` |
| `WIP` | `refactor(db): extract query builder` |
| `perbaikan lagi` | `fix(ui): perbaiki tombol tertutup keyboard` |

## Aturan Commit

1. Satu commit untuk satu perubahan logis. Jika subject butuh kata "dan", pertimbangkan untuk memecahnya.
2. Periksa `git diff --staged` sebelum commit.
3. Jangan pernah commit password, token, atau API key.
4. Usahakan setiap commit tetap bisa di-build.

## Instruksi untuk Asisten AI

Saat diminta membuat commit message:

1. Baca `git diff --staged` dan `git log --oneline -10`.
2. Ikuti gaya dan bahasa riwayat repositori. Jika tidak ada pola, gunakan panduan ini.
3. Tulis hanya berdasarkan isi diff. Jangan mengarang alasan atau nomor issue.
4. Jika ada beberapa perubahan yang tidak berkaitan, sarankan pemecahan commit.
5. Jika menemukan rahasia (secret) di diff, peringatkan dan jangan lanjutkan commit.
6. Jangan menjalankan `git commit` atau `git push` tanpa diminta.
