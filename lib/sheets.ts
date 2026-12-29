import { client, spreadsheetId, retry, SheetError } from "./sheets-core";
import { KOLOM, anggotaKeBaris, barisKeAnggota, buatId, idSchema, tahunSchema, type Anggota } from "./schema";
import { ambilCache, simpanCache, bersihkanCache } from "./cache";

/**
 * lib/sheets.ts - satu-satunya jalur ke Google Sheets.
 * Tanpa cache. Header salah = jangan menulis apa pun. Retry 429.
 */

export { SheetError, retry };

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

/** Daftar tahun yang tidak disembunyikan (untuk halaman publik). */
export async function daftarTahunTampil(): Promise<string[]> {
  const pas = ambilCache<string[]>("tahunTampil");
  if (pas) return pas;
  const { daftarTahunTersembunyi } = await import("./pengaturan-tahun");
  const [semua, tersembunyi] = await Promise.all([daftarTahun(), daftarTahunTersembunyi()]);
  const tampil = semua.filter((t) => !tersembunyi.has(t));
  simpanCache("tahunTampil", tampil);
  return tampil;
}

/** Ganti nama sheet tahun. Tolak bila tujuan sudah ada atau asal tidak ditemukan. */
export async function gantiNamaTahun(lama: string, baru: string, oleh: string): Promise<void> {
  const pLama = tahunSchema.safeParse(lama);
  if (!pLama.success) throw new SheetError("Tahun asal tidak valid", 400);
  if (!/^[A-Za-z0-9 _-]{1,40}$/.test(baru.trim())) {
    throw new SheetError("Nama tahun baru tidak valid (maks 40, huruf/angka/spasi/-/_)", 400);
  }
  const baruBersih = baru.trim();

  const meta = await retry(() =>
    client().spreadsheets.get({ spreadsheetId: spreadsheetId(), fields: "sheets.properties(sheetId,title)" })
  );
  const asal = meta.data.sheets?.find((s) => s.properties?.title === lama);
  const sheetIdAsal = asal?.properties?.sheetId;
  if (sheetIdAsal === undefined || sheetIdAsal === null) throw new SheetError(`Sheet "${lama}" tidak ditemukan`, 404);
  const bentrok = (meta.data.sheets || []).some((s) => s.properties?.title === baruBersih);
  if (bentrok) throw new SheetError(`Sheet "${baruBersih}" sudah ada.`, 409);

  await retry(() =>
    client().spreadsheets.batchUpdate({
      spreadsheetId: spreadsheetId(),
      requestBody: {
        requests: [
          { updateSheetProperties: { properties: { sheetId: sheetIdAsal, title: baruBersih }, fields: "title" } },
        ],
      },
    })
  );
  const { gantiKunciTahun } = await import("./pengaturan-tahun");
  await gantiKunciTahun(lama, baruBersih);
  await catatLog(oleh, "ganti-nama-tahun", "data", baruBersih, "", `Sheet ${lama} → ${baruBersih}`);
  bersihkanCache();
}

/** Baris header dan baris data pertama di setiap sheet tahun. */
export const HEADER_ROW = 6;
export const DATA_START_ROW = 7;

/** Validasi header baris 6 sheet `tahun`. Kembalikan pesan kesalahan atau null.
 * Kolom "Alamat Saat Ini" (index 13) boleh kosong header-nya di beberapa sheet asli;
 * nilainya tetap dibaca sesuai posisi, hanya penulisan kolom itu yang tidak dipakai. */
async function cekHeader(tahun: string): Promise<string | null> {
  const res = await retry(() =>
    client().spreadsheets.values.get({
      spreadsheetId: spreadsheetId(),
      range: `${tahun}!${HEADER_ROW}:${HEADER_ROW}`,
    })
  );
  const header = (res.data.values?.[0] || []).map((v) => String(v).trim());
  const cocok = KOLOM.every((k, i) => (k === "Alamat Saat Ini" ? true : header[i] === k));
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
    client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${tahun}!A${DATA_START_ROW}:P` })
  );
  return lengkapiId(tahun, res.data.values || []);
}

/**
 * Baca kop atas sheet (baris 1 sampai HEADER_ROW-1) dan ambil teks
 * setelah label "Koor Fosil" (mis. "Mas Fajar (Fajar Rivaldi)").
 * Kosong bila tidak ada.
 */
export async function bacaKorsil(tahun: string): Promise<string> {
  const p = tahunSchema.safeParse(tahun);
  if (!p.success) return "";
  const res = await retry(() =>
    client().spreadsheets.values.get({
      spreadsheetId: spreadsheetId(),
      range: `${tahun}!A1:E${HEADER_ROW - 1}`,
    })
  );
  for (const baris of res.data.values || []) {
    for (const sel of baris) {
      const m = String(sel).match(/koor\s*fosil\s*:?\s*(.+)/i);
      if (m) return m[1].trim();
    }
  }
  return "";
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
      perluId.push({ nomorBaris: idx + DATA_START_ROW, id: a.ID });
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
  const kunci = `banyak:${tahunList.join(",")}`;
  const pas = ambilCache<Map<string, Anggota[]>>(kunci);
  if (pas) return pas;
  const out = new Map<string, Anggota[]>();
  if (tahunList.length === 0) return out;
  const ranges = tahunList.map((t) => `${t}!A${DATA_START_ROW}:P`);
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
  simpanCache(kunci, out);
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
    client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${tahun}!A${DATA_START_ROW}:P` })
  );
  const barisList = res.data.values || [];
  for (let idx = 0; idx < barisList.length; idx++) {
    if (String(barisList[idx][0] ?? "").trim() === id) {
      return { anggota: barisKeAnggota(barisList[idx]), nomorBaris: idx + DATA_START_ROW };
    }
  }
  return null;
}

/** Tambah satu anggota (ID opsional untuk pemulihan); default ID baru. */
export async function tambahAnggota(
  tahun: string,
  input: Omit<Anggota, "ID">,
  id?: string
): Promise<Anggota> {
  const err = await cekHeader(tahun);
  if (err) throw new SheetError(err, 422);
  const res = await retry(() =>
    client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${tahun}!A${DATA_START_ROW}:A` })
  );
  const jumlah = (res.data.values || []).filter((r) => String(r[0] || "").trim() !== "").length;
  const anggota: Anggota = { ...input, ID: id ?? buatId(tahun) };
  await retry(() =>
    client().spreadsheets.values.append({
      spreadsheetId: spreadsheetId(),
      range: `${tahun}!A:P`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [anggotaKeBaris(anggota)] },
    })
  );
  bersihkanCache();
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
  bersihkanCache();
  return anggota;
}

/** Sheet bantu: arsip data terhapus dan catatan aktivitas. */
export const SHEET_TERHAPUS = "Terhapus";
export const SHEET_LOG = "Log";
export const HEADER_TERHAPUS = ["Waktu", "Oleh", "Tahun", ...KOLOM];
export const HEADER_LOG = ["Waktu", "Oleh", "Jenis", "Aksi", "Tahun", "ID", "Keterangan"];

/** Jenis log: data (tambah/edit/hapus/pulihkan) vs akses (login/logout). */
export const JENIS_LOG = ["data", "akses"] as const;
export type JenisLog = (typeof JENIS_LOG)[number];

/** Waktu Indonesia Barat, format `YYYY-MM-DD HH:mm`. */
function waktuJakarta(): string {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${g("year")}-${g("month")}-${g("day")} ${g("hour")}:${g("minute")}`;
}

// shortcut: validasi header sheet bantu hanya sekali per proses. Kalau header
// diubah manual saat server hidup, baru ketahuan setelah restart.
const sheetSiap = new Set<string>();

/** Pastikan sheet bantu ada dengan header benar. Tidak menulis bila header salah. */
async function pastikanSheet(title: string, header: string[]): Promise<void> {
  if (sheetSiap.has(title)) return;
  const meta = await retry(() =>
    client().spreadsheets.get({ spreadsheetId: spreadsheetId(), fields: "sheets.properties.title" })
  );
  const ada = (meta.data.sheets || []).some((s) => s.properties?.title === title);

  let perluHeader = !ada;
  if (ada) {
    const res = await retry(() =>
      client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${title}!1:1` })
    );
    const cur = (res.data.values?.[0] || []).map((v) => String(v).trim());
    if (cur.length === 0) perluHeader = true;
    else if (header.some((k, i) => cur[i] !== k)) {
      throw new SheetError(`Sheet "${title}" judul kolomnya tidak sesuai format.`, 422);
    }
  }

  if (!ada) {
    try {
      await retry(() =>
        client().spreadsheets.batchUpdate({
          spreadsheetId: spreadsheetId(),
          requestBody: { requests: [{ addSheet: { properties: { title } } }] },
        })
      );
    } catch {
      // Sudah dibuat proses lain; lanjut isi header.
    }
  }
  if (perluHeader) {
    await retry(() =>
      client().spreadsheets.values.update({
        spreadsheetId: spreadsheetId(),
        range: `${title}!A1`,
        valueInputOption: "RAW",
        requestBody: { values: [header] },
      })
    );
  }
  sheetSiap.add(title);
}

async function sheetIdDari(title: string): Promise<number> {
  const meta = await retry(() =>
    client().spreadsheets.get({ spreadsheetId: spreadsheetId(), fields: "sheets.properties(sheetId,title)" })
  );
  const id = meta.data.sheets?.find((s) => s.properties?.title === title)?.properties?.sheetId;
  if (id === undefined || id === null) throw new SheetError(`Sheet "${title}" tidak ditemukan`, 404);
  return id;
}

async function hapusBaris(title: string, nomorBaris: number): Promise<void> {
  const sheetId = await sheetIdDari(title);
  await retry(() =>
    client().spreadsheets.batchUpdate({
      spreadsheetId: spreadsheetId(),
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: { sheetId, dimension: "ROWS", startIndex: nomorBaris - 1, endIndex: nomorBaris },
            },
          },
        ],
      },
    })
  );
}

/** Catat aktivitas ke sheet Log. Kegagalan log tidak menggagalkan aksi utama. */
export async function catatLog(
  oleh: string,
  aksi: string,
  jenis: JenisLog = "data",
  tahun = "",
  id = "",
  keterangan = ""
): Promise<void> {
  try {
    await pastikanSheet(SHEET_LOG, HEADER_LOG);
    await retry(() =>
      client().spreadsheets.values.append({
        spreadsheetId: spreadsheetId(),
        range: `${SHEET_LOG}!A:G`,
        valueInputOption: "RAW",
        insertDataOption: "INSERT_ROWS",
        requestBody: { values: [[waktuJakarta(), oleh, jenis, aksi, tahun, id, keterangan]] },
      })
    );
  } catch (e) {
    console.error("catatLog gagal:", e instanceof Error ? e.message : e);
  }
}

/** Hapus baris milik `id`: salin ke sheet Terhapus dulu, baru hapus dari sheet tahun. */
export async function hapusAnggota(tahun: string, id: string, oleh: string): Promise<void> {
  const err = await cekHeader(tahun);
  if (err) throw new SheetError(err, 422);
  const ditemukan = await cariByid(tahun, id);
  if (!ditemukan) throw new SheetError("Data tidak ditemukan", 404);

  await pastikanSheet(SHEET_TERHAPUS, HEADER_TERHAPUS);
  await retry(() =>
    client().spreadsheets.values.append({
      spreadsheetId: spreadsheetId(),
      range: `${SHEET_TERHAPUS}!A:S`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [[waktuJakarta(), oleh, tahun, ...anggotaKeBaris(ditemukan.anggota)]],
      },
    })
  );
  await hapusBaris(tahun, ditemukan.nomorBaris);
  await catatLog(oleh, "hapus", "data", tahun, id, ditemukan.anggota["Nama Lengkap"]);
  bersihkanCache();
}

export type BarisTerhapus = {
  nomorBaris: number;
  waktu: string;
  oleh: string;
  tahun: string;
  anggota: Anggota;
};

/** Daftar data terhapus (terbaru di atas). */
export async function daftarTerhapus(): Promise<BarisTerhapus[]> {
  await pastikanSheet(SHEET_TERHAPUS, HEADER_TERHAPUS);
  const res = await retry(() =>
    client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${SHEET_TERHAPUS}!A2:S` })
  );
  const out: BarisTerhapus[] = [];
  (res.data.values || []).forEach((baris, idx) => {
    if (baris.every((c) => String(c).trim() === "")) return;
    out.push({
      nomorBaris: idx + 2,
      waktu: String(baris[0] ?? "").trim(),
      oleh: String(baris[1] ?? "").trim(),
      tahun: String(baris[2] ?? "").trim(),
      anggota: barisKeAnggota(baris.slice(3)),
    });
  });
  return out.reverse();
}

/**
 * Pulihkan satu baris dari sheet Terhapus ke sheet tahunnya.
 * `id` dari klien dipakai untuk memastikan baris belum bergeser.
 */
export async function pulihkanTerhapus(
  nomorBaris: number,
  id: string,
  oleh: string
): Promise<{ tahun: string; ID: string }> {
  if (!Number.isInteger(nomorBaris) || nomorBaris < 2) throw new SheetError("Baris tidak valid", 400);
  await pastikanSheet(SHEET_TERHAPUS, HEADER_TERHAPUS);
  const res = await retry(() =>
    client().spreadsheets.values.get({
      spreadsheetId: spreadsheetId(),
      range: `${SHEET_TERHAPUS}!A${nomorBaris}:S${nomorBaris}`,
    })
  );
  const baris = res.data.values?.[0];
  if (!baris || baris.every((c) => String(c).trim() === "")) throw new SheetError("Baris tidak ditemukan", 404);

  const tahun = String(baris[2] ?? "").trim();
  if (!tahunSchema.safeParse(tahun).success) throw new SheetError("Tahun pada baris tidak valid", 400);
  const anggota = barisKeAnggota(baris.slice(3));
  if (anggota.ID !== id) throw new SheetError("Baris sudah berubah. Muat ulang.", 409);

  const err = await cekHeader(tahun);
  if (err) throw new SheetError(err, 422);

  // Pakai ID lama bila masih sah dan belum dipakai; kalau tidak, buat baru.
  let idPakai = id;
  if (!idSchema.safeParse(idPakai).success || (await cariByid(tahun, idPakai))) {
    idPakai = buatId(tahun);
  }
  const { ID: _abaikan, ...input } = anggota;
  void _abaikan;
  await tambahAnggota(tahun, input, idPakai);

  await hapusBaris(SHEET_TERHAPUS, nomorBaris);
  await catatLog(oleh, "pulihkan", "data", tahun, idPakai, anggota["Nama Lengkap"]);
  return { tahun, ID: idPakai };
}

export type BarisLog = {
  waktu: string;
  oleh: string;
  jenis: string;
  aksi: string;
  tahun: string;
  id: string;
  keterangan: string;
};
/** Daftar aktivitas (terbaru di atas). */
export async function daftarLog(): Promise<BarisLog[]> {
  await pastikanSheet(SHEET_LOG, HEADER_LOG);
  const res = await retry(() =>
    client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${SHEET_LOG}!A2:G` })
  );
  const out: BarisLog[] = [];
  (res.data.values || []).forEach((baris) => {
    if (baris.every((c) => String(c).trim() === "")) return;
    out.push({
      waktu: String(baris[0] ?? "").trim(),
      oleh: String(baris[1] ?? "").trim(),
      jenis: String(baris[2] ?? "").trim(),
      aksi: String(baris[3] ?? "").trim(),
      tahun: String(baris[4] ?? "").trim(),
      id: String(baris[5] ?? "").trim(),
      keterangan: String(baris[6] ?? "").trim(),
    });
  });
  return out.reverse();
}

/** Struktur sheet yang dibuat/diperiksa saat init data. */
export type HasilInit = {
  sheet: string;
  aksi: "dibuat" | "header-diperbaiki" | "sudah-benar";
};

/**
 * Init data: pastikan sheet bantu (Log, Terhapus) ada dengan header benar.
 * Aman dijalankan berulang; sheet yang sudah benar tidak disentuh.
 */
export async function initSpreadsheet(): Promise<HasilInit[]> {
  const hasil: HasilInit[] = [];
  for (const [title, header] of [
    [SHEET_LOG, HEADER_LOG],
    [SHEET_TERHAPUS, HEADER_TERHAPUS],
  ] as const) {
    const meta = await retry(() =>
      client().spreadsheets.get({ spreadsheetId: spreadsheetId(), fields: "sheets.properties.title" })
    );
    const ada = (meta.data.sheets || []).some((s) => s.properties?.title === title);

    if (!ada) {
      await pastikanSheet(title, [...header]);
      hasil.push({ sheet: title, aksi: "dibuat" });
      continue;
    }

    const res = await retry(() =>
      client().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range: `${title}!1:1` })
    );
    const cur = (res.data.values?.[0] || []).map((v) => String(v).trim());
    if (cur.length === 0 || header.some((k, i) => cur[i] !== k)) {
      await retry(() =>
        client().spreadsheets.values.update({
          spreadsheetId: spreadsheetId(),
          range: `${title}!A1`,
          valueInputOption: "RAW",
          requestBody: { values: [header] },
        })
      );
      hasil.push({ sheet: title, aksi: "header-diperbaiki" });
    } else {
      hasil.push({ sheet: title, aksi: "sudah-benar" });
    }
    sheetSiap.add(title);
  }
  return hasil;
}

/** Info environment untuk halaman Setting (tanpa rahasia). */
export function infoEnv(): Record<string, string> {
  const cek = (v: string | undefined) =>
    v ? (v.length > 12 ? `${v.slice(0, 6)}…${v.slice(-4)}` : "terisi") : "belum diisi";
  return {
    NEXT_PUBLIC_FIREBASE_API_KEY: cek(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "belum diisi",
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "belum diisi",
    FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL || "belum diisi",
    FIREBASE_PRIVATE_KEY: cek(process.env.FIREBASE_PRIVATE_KEY),
    SHEETS_CLIENT_EMAIL: process.env.SHEETS_CLIENT_EMAIL || "belum diisi",
    SHEETS_PRIVATE_KEY: cek(process.env.SHEETS_PRIVATE_KEY),
    SPREADSHEET_ID: process.env.SPREADSHEET_ID || "belum diisi",
    SERVICE_ACCOUNT_PATH: process.env.SERVICE_ACCOUNT_PATH || "belum diisi",
  };
}

/** Buat sheet tahun baru: struktur sama seperti sheet asli —
 * 5 baris judul/kepengurusan kosong, header KOLOM di baris 6.
 * Tolak bila sheet sudah ada. */
export async function buatSheetTahun(tahun: string, oleh: string): Promise<void> {
  const p = tahunSchema.safeParse(tahun);
  if (!p.success) throw new SheetError("Tahun tidak valid", 400);

  const meta = await retry(() =>
    client().spreadsheets.get({ spreadsheetId: spreadsheetId(), fields: "sheets.properties.title" })
  );
  const ada = (meta.data.sheets || []).some((s) => s.properties?.title === tahun);
  if (ada) throw new SheetError(`Sheet "${tahun}" sudah ada.`, 409);

  await retry(() =>
    client().spreadsheets.batchUpdate({
      spreadsheetId: spreadsheetId(),
      requestBody: { requests: [{ addSheet: { properties: { title: tahun } } }] },
    })
  );

  // Baris 1-5 kosong (judul/kepengurusan), header di baris 6.
  await retry(() =>
    client().spreadsheets.values.update({
      spreadsheetId: spreadsheetId(),
      range: `${tahun}!A${HEADER_ROW}`,
      valueInputOption: "RAW",
      requestBody: { values: [[...KOLOM]] },
    })
  );

  await catatLog(oleh, "buat-tahun", "data", tahun, "", `Sheet tahun ${tahun} dibuat`);
}

/** Hapus satu sheet tahun (beserta isinya). Tolak bila sheet tidak ditemukan. */
export async function hapusSheetTahun(tahun: string, oleh: string): Promise<void> {
  const p = tahunSchema.safeParse(tahun);
  if (!p.success) throw new SheetError("Tahun tidak valid", 400);

  const id = await sheetIdDari(tahun);
  await retry(() =>
    client().spreadsheets.batchUpdate({
      spreadsheetId: spreadsheetId(),
      requestBody: { requests: [{ deleteSheet: { sheetId: id } }] },
    })
  );

  await catatLog(oleh, "hapus-tahun", "data", tahun, "", `Sheet tahun ${tahun} dihapus`);
}
