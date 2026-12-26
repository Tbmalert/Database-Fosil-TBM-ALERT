/**
 * Perbaiki header sheet Log: tambah kolom "Jenis" di posisi C,
 * lalu isi "data" untuk baris lama yang belum punya jenis.
 * Pakai: node --env-file=.env.local --import tsx scripts/perbaiki-log.ts
 */
import { google } from "googleapis";
import { readFileSync } from "node:fs";
import { SHEET_LOG, HEADER_LOG } from "../lib/sheets";

const KEY_PATH = process.env.SERVICE_ACCOUNT_PATH || "./service-account.json";
const keyEnv = process.env.SHEETS_PRIVATE_KEY;
const key = keyEnv
  ? keyEnv.replace(/\\n/g, "\n")
  : JSON.parse(readFileSync(KEY_PATH, "utf8")).private_key;
const auth = new google.auth.JWT({
  email: process.env.SHEETS_CLIENT_EMAIL,
  key,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});
const sheets = google.sheets({ version: "v4", auth });
const id = process.env.SPREADSHEET_ID;
if (!id) throw new Error("SPREADSHEET_ID belum diisi");

async function main() {
  const meta = await sheets.spreadsheets.get({ spreadsheetId: id, fields: "sheets.properties(sheetId,title)" });
  const sheet = meta.data.sheets?.find((s) => s.properties?.title === SHEET_LOG);
  if (!sheet) throw new Error(`Sheet "${SHEET_LOG}" tidak ada`);

  const res = await sheets.spreadsheets.values.get({ spreadsheetId: id, range: `${SHEET_LOG}!A1:G` });
  const rows = res.data.values || [];
  const header = (rows[0] || []).map((v) => String(v).trim());
  console.log("Header sekarang:", JSON.stringify(header));

  if (header.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: id,
      range: `${SHEET_LOG}!A1`,
      valueInputOption: "RAW",
      requestBody: { values: [HEADER_LOG] },
    });
    console.log("Header dibuat:", HEADER_LOG.join(" | "));
    return;
  }

  // Sudah sesuai? selesai.
  if (HEADER_LOG.every((k, i) => header[i] === k)) {
    console.log("Header sudah sesuai. Tidak ada perubahan.");
    return;
  }

  // Header lama 6 kolom: sisipkan "Jenis" di posisi C (index 2).
  if (header[0] === "Waktu" && header[1] === "Oleh" && header[2] === "Aksi") {
    const sheetId = sheet.properties?.sheetId;
    if (sheetId === undefined || sheetId === null) throw new Error("sheetId tidak ditemukan");
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: id,
      requestBody: {
        requests: [
          {
            insertDimension: {
              range: { sheetId, dimension: "COLUMNS", startIndex: 2, endIndex: 3 },
            },
          },
        ],
      },
    });
    console.log("Kolom C disisipkan untuk Jenis");
  }

  // Tulis header baru
  await sheets.spreadsheets.values.update({
    spreadsheetId: id,
    range: `${SHEET_LOG}!A1:G1`,
    valueInputOption: "RAW",
    requestBody: { values: [HEADER_LOG] },
  });
  console.log("Header diperbarui:", HEADER_LOG.join(" | "));

  // Isi Jenis = "data" untuk baris lama yang kolom C-nya kosong
  const dataRows = rows.slice(1);
  const perluIsi: { range: string; values: string[][] }[] = [];
  dataRows.forEach((r, i) => {
    if (r.every((c) => String(c).trim() === "")) return;
    const jenis = String(r[2] ?? "").trim();
    if (!jenis) {
      perluIsi.push({ range: `${SHEET_LOG}!C${i + 2}`, values: [["data"]] });
    }
  });
  if (perluIsi.length > 0) {
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: id,
      valueInputOption: "RAW",
      requestBody: { data: perluIsi },
    });
    console.log(`Baris lama diisi jenis "data": ${perluIsi.length} baris`);
  }
  console.log("Selesai.");
}
main().catch((e) => {
  console.error("Gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
