/** Uji: baris tanpa ID diberi ID otomatis oleh server saat dibaca. */
import { google } from "googleapis";
import { readFileSync } from "node:fs";
import { bacaTahun } from "../lib/sheets";

async function main() {
  const k = JSON.parse(readFileSync("./service-account.json", "utf8"));
  const auth = new google.auth.JWT({ email: k.client_email, key: k.private_key, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const s = google.sheets({ version: "v4", auth });
  const id = process.env.SPREADSHEET_ID!;

  const sebelum = await s.spreadsheets.values.get({ spreadsheetId: id, range: "2022!A3" });
  const idLama = sebelum.data.values?.[0]?.[0];
  await s.spreadsheets.values.update({ spreadsheetId: id, range: "2022!A3", valueInputOption: "RAW", requestBody: { values: [[""]] } });

  const list = await bacaTahun("2022");
  const sesudah = await s.spreadsheets.values.get({ spreadsheetId: id, range: "2022!A3" });
  const idBaru = sesudah.data.values?.[0]?.[0];

  console.log("ID lama:", idLama, "| ID baru:", idBaru, "| tertulis balik:", idBaru !== "" && idBaru !== idLama);
  console.log("Terbaca di daftar:", list.some((a) => a.ID === idBaru));
  if (!idBaru || !list.some((a) => a.ID === idBaru)) process.exit(1);
}
main().catch((e) => { console.error("GAGAL:", e.message); process.exit(1); });
