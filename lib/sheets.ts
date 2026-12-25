import { google } from "googleapis";
import { KOLOM, anggotaKeBaris, barisKeAnggota, buatId, idSchema, tahunSchema, type Anggota } from "./schema";
import { readFileSync } from "node:fs";

/**
 * lib/sheets.ts - satu-satunya jalur ke Google Sheets.
 * Tanpa cache. Header salah = jangan menulis apa pun. Retry 429.
 */

const KEY_PATH = process.env.SERVICE_ACCOUNT_PATH || "./service-account.json";

let sheetsClient: ReturnType<typeof google.sheets> | null = null;

function client() {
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

function spreadsheetId(): string {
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

async function retry<T>(fn: () => Promise<T>, kali = 3): Promise<T> {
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

/** Daftar semua sheet bernama 4 digit (tahun). */
export async function daftarTahun(): Promise<string[]> {
  const res = await retry(() =>
    client().spreadsheets.get({ spreadsheetId: spreadsheetId(), fields: "sheets.properties.title" })
  );
  const titles = (res.data.sheets || [])
    .map((s) => s.properties?.title || "")
    .filter((t) => /^\d{4}$/.test(t))
    .sort();
  return titles;
}

/** Validasi header baris 1 sheet `tahun`. Kembalikan pesan kesalahan atau null. */
async function cekHeader(tahun: string): Promise<string | null> {
  const res = await retry(() =>
    client().spreadsheets.values.get({
      spreadsheetId: spreadsheetId(),
      range: `${tahun}!1:1`,
    })
  );
  const header = (res.data.values?.[0] || []).map((v) => String(v).trim());
  const cocok = KOLOM.every((k, i) => header[i] === k);
  if (!cocok) {
    return `Sheet "${tahun}" tidak diproses: judul kolomnya tidak sesuai format.`;
  }
  return null;
}

/** Baca satu sheet tahun. Melempar SheetError bila header salah. */
export async function bacaTahun(tahun: string): Promise<Anggota[]> {
  const p = tahunSchema.safeParse(tahun);
  if (!p.success) throw new SheetError("Tahun tidak valid", 400);
  const err = await cekHeader(tahun);
  if (err) throw new SheetError(err, 422);
  const res = await retry(() =>
    client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${tahun}!A2:P` })
  );
  return lengkapiId(tahun, res.data.values || []);
}

/**
 * Ubah baris mentah menjadi Anggota. Baris tanpa ID diberi ID lalu
 * ditulis balik ke sheet (sekali), supaya tautan detail tidak berubah-ubah.
 */
async function lengkapiId(tahun: string, barisList: unknown[][]): Promise<Anggota[]> {
  const out: Anggota[] = [];
  const perluId: { nomorBaris: number; id: string }[] = [];
  barisList.forEach((baris, idx) => {
    if (baris.every((c) => String(c).trim() === "")) return;
    const a = barisKeAnggota(baris);
    if (!a.ID) {
      a.ID = buatId(tahun);
      perluId.push({ nomorBaris: idx + 2, id: a.ID });
    }
    out.push(a);
  });
  if (perluId.length > 0) {
    await retry(() =>
      client().spreadsheets.values.batchUpdate({
        spreadsheetId: spreadsheetId(),
        requestBody: {
          valueInputOption: "RAW",
          data: perluId.map((p) => ({ range: `${tahun}!A${p.nomorBaris}`, values: [[p.id]] })),
        },
      })
    );
  }
  return out;
}

/** Baca banyak tahun sekaligus dengan batchGet. (Tidak menulis ID otomatis.) */
export async function bacaBanyakTahun(tahunList: string[]): Promise<Map<string, Anggota[]>> {
  const out = new Map<string, Anggota[]>();
  if (tahunList.length === 0) return out;
  const ranges = tahunList.map((t) => `${t}!A2:P`);
  const res = await retry(() =>
    client().spreadsheets.values.batchGet({ spreadsheetId: spreadsheetId(), ranges })
  );
  (res.data.valueRanges || []).forEach((vr, idx) => {
    const list: Anggota[] = [];
    for (const baris of vr.values || []) {
      if (baris.every((c) => String(c).trim() === "")) continue;
      list.push(barisKeAnggota(baris));
    }
    out.set(tahunList[idx], list);
  });
  return out;
}

/** Cari satu anggota berdasarkan ID tepat, dari baris mentah (nomor baris akurat). */
export async function cariByid(
  tahun: string,
  id: string
): Promise<{ anggota: Anggota; nomorBaris: number } | null> {
  const p = idSchema.safeParse(id);
  if (!p.success) throw new SheetError("Format ID tidak valid", 400);
  const err = await cekHeader(tahun);
  if (err) throw new SheetError(err, 422);
  const res = await retry(() =>
    client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${tahun}!A2:P` })
  );
  const barisList = res.data.values || [];
  for (let idx = 0; idx < barisList.length; idx++) {
    if (String(barisList[idx][0] ?? "").trim() === id) {
      return { anggota: barisKeAnggota(barisList[idx]), nomorBaris: idx + 2 };
    }
  }
  return null;
}

/** Tambah satu anggota di baris pertama yang kosong. */
export async function tambahAnggota(tahun: string, input: Omit<Anggota, "ID">): Promise<Anggota> {
  const err = await cekHeader(tahun);
  if (err) throw new SheetError(err, 422);
  const res = await retry(() =>
    client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${tahun}!A2:A` })
  );
  const jumlah = (res.data.values || []).filter((r) => String(r[0] || "").trim() !== "").length;
  const anggota: Anggota = { ...input, ID: buatId(tahun) };
  await retry(() =>
    client().spreadsheets.values.append({
      spreadsheetId: spreadsheetId(),
      range: `${tahun}!A:P`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [anggotaKeBaris(anggota)] },
    })
  );
  void jumlah;
  return anggota;
}

/**
 * Timpa baris milik `id` dengan data baru.
 * Tolak 409 bila isi lama sudah berubah dibanding `versiLama` (isi sebelumnya yang dikirim klien).
 */
export async function editAnggota(
  tahun: string,
  id: string,
  input: Omit<Anggota, "ID">,
  versiLama?: string
): Promise<Anggota> {
  const err = await cekHeader(tahun);
  if (err) throw new SheetError(err, 422);
  const ditemukan = await cariByid(tahun, id);
  if (!ditemukan) throw new SheetError("Data tidak ditemukan", 404);
  if (versiLama !== undefined && JSON.stringify(ditemukan.anggota) !== versiLama) {
    throw new SheetError("Data ini sudah diubah orang lain. Muat ulang.", 409);
  }
  const anggota: Anggota = { ...input, ID: id };
  await retry(() =>
    client().spreadsheets.values.update({
      spreadsheetId: spreadsheetId(),
      range: `${tahun}!A${ditemukan.nomorBaris}:P${ditemukan.nomorBaris}`,
      valueInputOption: "RAW",
      requestBody: { values: [anggotaKeBaris(anggota)] },
    })
  );
  return anggota;
}

/** Hapus baris milik `id` (shift cells up). */
export async function hapusAnggota(tahun: string, id: string): Promise<void> {
  const err = await cekHeader(tahun);
  if (err) throw new SheetError(err, 422);
  const ditemukan = await cariByid(tahun, id);
  if (!ditemukan) throw new SheetError("Data tidak ditemukan", 404);
  const meta = await client().spreadsheets.get({ spreadsheetId: spreadsheetId() });
  const sheetId = meta.data.sheets?.find((s) => s.properties?.title === tahun)?.properties?.sheetId;
  if (sheetId === undefined) throw new SheetError(`Sheet "${tahun}" tidak ditemukan`, 404);
  await retry(() =>
    client().spreadsheets.batchUpdate({
      spreadsheetId: spreadsheetId(),
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId,
                dimension: "ROWS",
                startIndex: ditemukan.nomorBaris - 1,
                endIndex: ditemukan.nomorBaris,
              },
            },
          },
        ],
      },
    })
  );
}
