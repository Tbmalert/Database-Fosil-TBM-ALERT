/**
 * scripts/buat-akun-alert.ts - buat akun viewer untuk semua anggota ALERT
 * dari PDF (TBM ALERT XXVII) dan Google Docs (DATA ALERT 2026-2027).
 *
 * Pakai: node --env-file=.env.local --import tsx scripts/buat-akun-alert.ts
 *
 * Setiap anggota mendapat:
 *  - username: alert-<nomor alert bersih, slash → minus> (mis. alert-2025-XXVII-02)
 *  - password: sama untuk semua (tbmalertjos)
 *  - role: viewer (dapat diubah admin/superadmin lewat halaman Akun)
 * Nama duplikat ditolak (username harus unik).
 */
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { adminAuth } from "../lib/firebase-admin";
import { usernameKeEmail } from "../lib/roles";

const PASSWORD = "tbmalertjos";
const PDF_PATH = "/home/anonymous/.hermes/cache/documents/files/city-school-head.pdf";
const GDOCS_URL =
  "https://docs.google.com/document/d/176FaemaVbxNXVwTgCYsSGc9YXLnifXWO/export?format=txt";

type Anggota = { nama: string; nomor: string };

/** "2025//XXVII/02" atau "2025/XXVII/02" → "2025/XXVII/02". */
function bersihkanNomor(n: string): string {
  return n.replace(/\s+/g, "").replace(/\/{2,}/g, "/");
}

/** "2025/XXVII/02" → "alert-2025-XXVII-02". */
function nomorKeUsername(nomor: string): string {
  return "alert-" + nomor.replace(/\//g, "-");
}

/** Ambil data dari PDF (kolom: no, nama, nomor alert). */
function dariPdf(path: string): Anggota[] {
  const teks = execSync(`pdftotext -layout "${path}" -`, { encoding: "utf8" });
  const out: Anggota[] = [];
  for (const baris of teks.split("\n")) {
    const m = baris.match(/^\s*\d+\.\s+(.+?)\s{2,}(\d{4}\/[IVX]+\/\d+)\s*$/);
    if (m) out.push({ nama: m[1].trim(), nomor: bersihkanNomor(m[2]) });
  }
  return out;
}

/** Ambil data dari Google Docs (tabel: no, nama, NIM, nomor, kelompok). */
function dariGdocs(url: string): Anggota[] {
  const teks = execSync(`curl -sL "${url}"`, { encoding: "utf8" });
  const baris = teks
    .replace(/\r/g, "")
    .split("\n")
    .map((b) => b.replace(/^\t+/, "").trim());
  const out: Anggota[] = [];
  for (let i = 0; i < baris.length; i++) {
    if (!/^\d+\.$/.test(baris[i])) continue;
    const nama = baris[i + 1];
    const nim = baris[i + 2];
    const nomor = baris[i + 3];
    if (nama && nim && /^\d{4}\/[IVX]+\/\d+$/.test(bersihkanNomor(nomor))) {
      out.push({ nama: nama.trim(), nomor: bersihkanNomor(nomor) });
    }
  }
  return out;
}

async function main() {
  const sumber = [...dariPdf(PDF_PATH), ...dariGdocs(GDOCS_URL)];
  console.log("Total anggota terbaca:", sumber.length);

  // Tolak duplikat nama & nomor.
  const lihatNama = new Set<string>();
  const lihatNomor = new Set<string>();
  const unik: Anggota[] = [];
  let duplikat = 0;
  for (const a of sumber) {
    const kunci = a.nama.toLowerCase();
    if (lihatNama.has(kunci) || lihatNomor.has(a.nomor)) {
      duplikat++;
      console.log("Duplikat dilewati:", a.nama, a.nomor);
      continue;
    }
    lihatNama.add(kunci);
    lihatNomor.add(a.nomor);
    unik.push(a);
  }
  console.log("Akun akan dibuat:", unik.length, "| duplikat:", duplikat);

  const auth = adminAuth();
  let dibuat = 0;
  let sudahAda = 0;
  for (const a of unik) {
    const username = nomorKeUsername(a.nomor);
    const email = usernameKeEmail(username);
    try {
      const u = await auth.getUserByEmail(email);
      await auth.updateUser(u.uid, { displayName: a.nama, password: PASSWORD });
      sudahAda++;
    } catch {
      const u = await auth.createUser({
        email,
        password: PASSWORD,
        displayName: a.nama,
      });
      await auth.setCustomUserClaims(u.uid, { peran: "viewer" });
      dibuat++;
    }
  }
  console.log(`Selesai. Dibuat: ${dibuat}, diperbarui: ${sudahAda}`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
