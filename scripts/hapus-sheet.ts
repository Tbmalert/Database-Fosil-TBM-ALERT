/** Hapus satu sheet (untuk bersih-bersih uji). Pakai: npm run hapus:sheet -- 2027 */
import { google } from "googleapis";
import { readFileSync } from "node:fs";
async function main() {
  const judul = process.argv.slice(2)[0];
  const k = JSON.parse(readFileSync("./service-account.json", "utf8"));
  const auth = new google.auth.JWT({ email: k.client_email, key: k.private_key, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const s = google.sheets({ version: "v4", auth });
  const id = process.env.SPREADSHEET_ID!;
  const meta = await s.spreadsheets.get({ spreadsheetId: id });
  const sh = meta.data.sheets?.find((x) => x.properties?.title === judul);
  if (sh?.properties?.sheetId === undefined) { console.error("Sheet tidak ada:", judul); process.exit(1); }
  await s.spreadsheets.batchUpdate({ spreadsheetId: id, requestBody: { requests: [{ deleteSheet: { sheetId: sh.properties.sheetId } }] } });
  console.log("Sheet dihapus:", judul);
}
main().catch((e) => { console.error("GAGAL:", e.message); process.exit(1); });
