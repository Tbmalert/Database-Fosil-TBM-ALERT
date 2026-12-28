/**
 * lib/sheets-core.ts - koneksi Google Sheets bersama (dipakai lib/sheets.ts
 * dan lib/pengaturan-tahun.ts). Satu-satunya tempat kredensial dibaca.
 */
import { google } from "googleapis";
import { readFileSync } from "node:fs";

const KEY_PATH = process.env.SERVICE_ACCOUNT_PATH || "./service-account.json";

let sheetsClient: ReturnType<typeof google.sheets> | null = null;

export function client() {
  if (sheetsClient) return sheetsClient;
  const email = process.env.SHEETS_CLIENT_EMAIL;
  const keyEnv = process.env.SHEETS_PRIVATE_KEY;
  let key: string;
  if (keyEnv) {
    key = keyEnv.replace(/\\n/g, "\n");
  } else {
    key = JSON.parse(readFileSync(KEY_PATH, "utf8")).private_key;
  }
  const auth = new google.auth.JWT({ email, key, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  sheetsClient = google.sheets({ version: "v4", auth });
  return sheetsClient;
}

export function spreadsheetId(): string {
  const id = process.env.SPREADSHEET_ID;
  if (!id) throw new SheetError("SPREADSHEET_ID belum diisi di environment", 500);
  return id;
}

export class SheetError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export async function retry<T>(fn: () => Promise<T>, kali = 3): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < kali; i++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      const status = (e as { code?: number }).code;
      if (status === 429 || status === 500 || status === 503) {
        await new Promise((r) => setTimeout(r, 500 * 2 ** i));
        continue;
      }
      throw e;
    }
  }
  throw lastErr;
}
