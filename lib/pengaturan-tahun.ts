/**
 * lib/pengaturan-tahun.ts - pengaturan per sheet tahun (disimpan di sheet "Pengaturan").
 * Bentuk: baris `tahun|kunci|nilai`. Hanya kunci "tersembunyi" untuk saat ini.
 * Nilai "1" = tersembunyi dari daftar tahun, "0"/tidak ada = tampil.
 */
import { client, spreadsheetId, retry } from "./sheets-core";

export const SHEET_PENGATURAN = "Pengaturan";
export const HEADER_PENGATURAN = ["Tahun", "Kunci", "Nilai"];

export type PengaturanTahun = Record<string, Record<string, string>>;

/** Baca semua pengaturan tahun. Sheet belum ada → dibuat dulu (kosong). */
export async function bacaPengaturanTahun(): Promise<PengaturanTahun> {
  await pastikanSheetPengaturan();
  const res = await retry(() =>
    client().spreadsheets.values.get({
      spreadsheetId: spreadsheetId(),
      range: `${SHEET_PENGATURAN}!A2:C`,
    })
  );
  const out: PengaturanTahun = {};
  for (const baris of res.data.values || []) {
    const [tahun = "", kunci = "", nilai = ""] = baris.map((v) => String(v ?? "").trim());
    if (!tahun || !kunci) continue;
    (out[tahun] ??= {})[kunci] = nilai;
  }
  return out;
}

/** Simpan satu nilai pengaturan tahun (tambah atau ubah barisnya). */
export async function simpanPengaturanTahun(
  tahun: string,
  kunci: string,
  nilai: string
): Promise<void> {
  const semua = await bacaPengaturanTahun();
  const barisLama = Object.entries(semua).findIndex(([t]) => t === tahun);
  const nomorBaris = barisLama >= 0 ? barisLama + 2 : (Object.keys(semua).length + 2);
  await retry(() =>
    client().spreadsheets.values.update({
      spreadsheetId: spreadsheetId(),
      range: `${SHEET_PENGATURAN}!A${nomorBaris}:C${nomorBaris}`,
      valueInputOption: "RAW",
      requestBody: { values: [[tahun, kunci, nilai]] },
    })
  );
}

/** Pastikan sheet Pengaturan ada dengan header benar. */
export async function pastikanSheetPengaturan(): Promise<void> {
  const meta = await retry(() =>
    client().spreadsheets.get({ spreadsheetId: spreadsheetId(), fields: "sheets.properties.title" })
  );
  const ada = (meta.data.sheets || []).some((s) => s.properties?.title === SHEET_PENGATURAN);
  if (!ada) {
    try {
      await retry(() =>
        client().spreadsheets.batchUpdate({
          spreadsheetId: spreadsheetId(),
          requestBody: {
            requests: [{ addSheet: { properties: { title: SHEET_PENGATURAN } } }],
          },
        })
      );
    } catch {
      // Sudah dibuat proses lain.
    }
    await retry(() =>
      client().spreadsheets.values.update({
        spreadsheetId: spreadsheetId(),
        range: `${SHEET_PENGATURAN}!A1`,
        valueInputOption: "RAW",
        requestBody: { values: [HEADER_PENGATURAN] },
      })
    );
  }
}

/** Daftar tahun yang disembunyikan (nilai "1"). */
export async function daftarTahunTersembunyi(): Promise<Set<string>> {
  const semua = await bacaPengaturanTahun();
  const out = new Set<string>();
  for (const [tahun, kunci] of Object.entries(semua)) {
    if (kunci["tersembunyi"] === "1") out.add(tahun);
  }
  return out;
}

/** Ganti kunci tahun lama → baru di sheet Pengaturan (setelah rename sheet). */
export async function gantiKunciTahun(lama: string, baru: string): Promise<void> {
  const semua = await bacaPengaturanTahun();
  if (!semua[lama]) return;
  const barisLama = Object.keys(semua).indexOf(lama) + 2;
  await retry(() =>
    client().spreadsheets.values.update({
      spreadsheetId: spreadsheetId(),
      range: `${SHEET_PENGATURAN}!A${barisLama}:C${barisLama}`,
      valueInputOption: "RAW",
      requestBody: { values: [[baru, "tersembunyi", semua[lama]["tersembunyi"] ?? "0"]] },
    })
  );
}
