/**
 * Isi ulang satu sheet tiruan dengan 20 baris data palsu.
 * Pakai: npm run isi:palsu -- 2022
 */
import { google } from "googleapis";
import { readFileSync } from "node:fs";
import { KOLOM } from "../lib/schema";
import { dataFiktif } from "./data-palsu";

async function main() {
  const tahun = process.argv.slice(2)[0];
  if (!/^\d{4}$/.test(tahun || "")) {
    console.error("Pakai: npm run isi:palsu -- <tahun>");
    process.exit(1);
  }
  const k = JSON.parse(readFileSync("./service-account.json", "utf8"));
  const auth = new google.auth.JWT({ email: k.client_email, key: k.private_key, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const s = google.sheets({ version: "v4", auth });
  const id = process.env.SPREADSHEET_ID!;
  await s.spreadsheets.values.update({
    spreadsheetId: id,
    range: `${tahun}!A1:P`,
    valueInputOption: "RAW",
    requestBody: { values: [KOLOM.map(String), ...dataFiktif(tahun)] },
  });
  console.log(`Sheet ${tahun} diisi ${dataFiktif(tahun).length} baris fiktif.`);
}
main().catch((e) => { console.error("GAGAL:", e.message); process.exit(1); });
