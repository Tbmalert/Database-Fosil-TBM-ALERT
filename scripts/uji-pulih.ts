/**
 * Uji pemulihan (fire drill): baca backup spreadsheet langsung dari folder
 * Drive backup dan cocokkan header-nya dengan format app (16 kolom, ID di
 * kolom A, header row 6, data row 7).
 *
 * Jalankan: npm run uji:pulih
 * Butuh: BACKUP_FOLDER_ID di .env.local, dan folder itu dibagikan (Reader)
 *        ke email service account Sheets.
 */
import { google } from "googleapis";
import { readFileSync } from "node:fs";
import { KOLOM } from "../lib/schema";

/** Header app tanpa kolom opsional "Alamat Saat Ini" (boleh kosong di sheet asli). */
const WAJIB = KOLOM.filter((k) => k !== "Alamat Saat Ini");

async function main() {
  const folderId = process.env.BACKUP_FOLDER_ID;
  if (!folderId) {
    console.error("Isi BACKUP_FOLDER_ID di .env.local");
    process.exit(1);
  }

  const sa = JSON.parse(readFileSync(process.env.SERVICE_ACCOUNT_PATH || "./service-account.json", "utf8"));
  const auth = new google.auth.JWT({
    email: sa.client_email,
    key: sa.private_key,
    scopes: ["https://www.googleapis.com/auth/drive.readonly", "https://www.googleapis.com/auth/spreadsheets"],
  });
  const drive = google.drive({ version: "v3", auth });
  const sheets = google.sheets({ version: "v4", auth });

  // 1. Backup terbaru di folder.
  const res = await drive.files.list({
    q: `'${folderId}' in parents and trashed=false`,
    orderBy: "createdTime desc",
    pageSize: 1,
    fields: "files(id,name,createdTime)",
  });
  const f = res.data.files?.[0];
  if (!f) {
    console.error("Tidak ada backup di folder itu. Jalankan backupBulanan dulu.");
    process.exit(1);
  }
  console.log("Backup terbaru:", f.name, `(${f.createdTime})`);

  // 2. Daftar sheet tahun di backup.
  const meta = await sheets.spreadsheets.get({ spreadsheetId: f.id! });
  const judul = (meta.data.sheets ?? [])
    .map((s) => s.properties?.title ?? "")
    .filter((t) => /^\d{4}$/.test(t));
  console.log("Sheet tahun:", judul.join(", "), `(${judul.length})`);
  if (judul.length === 0) throw new Error("Tidak ada sheet tahun di backup");

  // 3. Cocokkan header tiap sheet dengan format app.
  let cocok = 0;
  const beda: string[] = [];
  for (const t of judul) {
    const r = await sheets.spreadsheets.values.get({ spreadsheetId: f.id!, range: `${t}!A6:P6` });
    const header = (r.data.values?.[0] ?? []).map((v) => String(v).trim());
    const sesuai = WAJIB.every((k, i) => header[i] === k);
    if (sesuai) {
      cocok += 1;
    } else {
      beda.push(t);
    }
  }
  console.log(`Header sesuai format app: ${cocok}/${judul.length} sheet`);
  if (beda.length > 0) {
    console.log("Sheet dengan header lama (perlu migrasi saat pemulihan):", beda.join(", "));
    console.log("Catatan: header lama tidak punya kolom ID dan urutan kolom beda.");
    console.log("Pemulihan tetap mungkin, tapi butuh pemetaan kolom + pembuatan ID ulang.");
    process.exit(2);
  }
  console.log("PEMULIHAN OK: semua sheet siap dibaca app tanpa migrasi.");
}

main().catch((e) => {
  console.error("PEMULIHAN GAGAL:", e.message);
  process.exit(1);
});
