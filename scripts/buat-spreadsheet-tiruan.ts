/**
 * Buat spreadsheet tiruan untuk pengujian: 20 sheet (2007-2026),
 * header 16 kolom, 20 baris data fiktif per sheet.
 * Tidak menyentuh spreadsheet asli.
 */
import { google } from "googleapis";
import { readFileSync } from "node:fs";
import { KOLOM } from "../lib/schema";

const namaDepan = ["Ayu", "Bima", "Citra", "Dimas", "Eka", "Fajar", "Gita", "Hana", "Iqbal", "Joko", "Kartika", "Lutfi", "Maya", "Nanda", "Oscar", "Putri", "Rizki", "Sari", "Tegar", "Umar"];
const namaBelakang = ["Pratama", "Wijaya", "Saputra", "Nugroho", "Anggraini", "Lestari", "Mahendra", "Kusuma", "Ramadhani", "Hidayat"];
const kota = ["Yogyakarta", "Solo", "Semarang", "Magelang", "Klaten", "Bantul", "Sleman", "Purworejo", "Temanggung", "Boyolali"];
const divisi = ["Anggota Divisi Kegiatan", "Anggota Divisi Obat", "Anggota Divisi Logistik", "Humas", "Danus", "Bendahara", "Sekretaris", "Wabos"];
const kesibukan = ["Mahasiswa", "Perawat", "Dokter Muda", "Bekerja", "Wirausaha"];

function pad(n: number, len = 2) {
  return String(n).padStart(len, "0");
}

function dataFiktif(tahun: string) {
  const baris: (string | number)[][] = [];
  for (let i = 1; i <= 20; i++) {
    const d = namaDepan[(i * 7) % namaDepan.length];
    const b = namaBelakang[(i * 3) % namaBelakang.length];
    const bln = pad((i % 12) + 1);
    const tgl = pad((i % 27) + 1);
    baris.push([
      `${tahun}-${d.toLowerCase().slice(0, 1)}${b.toLowerCase().slice(0, 1)}${pad(i, 2)}x`, // ID
      `${d} ${b}`,
      d,
      i % 2 === 0 ? "Perempuan" : "Laki Laki",
      divisi[i % divisi.length],
      kota[i % kota.length],
      `${tgl}-${bln}-${Number(tahun) - 3}`,
      `${tahun}/${pad(2000 + (i % 30), 3)}/${pad(i, 2)}`,
      `08${pad(1000000000 + i * 137, 10)}`,
      `${d.toLowerCase()}.${b.toLowerCase()}@contoh.id`,
      `${d.toLowerCase()}${i}`,
      `@${d.toLowerCase()}_${b.toLowerCase()}`,
      `Jl. Contoh No. ${i}, ${kota[i % kota.length]}`,
      kota[i % kota.length],
      i % 3 === 0 ? "-" : kota[(i + 3) % kota.length],
      kesibukan[i % kesibukan.length],
    ]);
  }
  return baris;
}

async function main() {
  // Service account tidak punya kuota Drive pribadi: buat dari OAuth akun manusia.
  // Butuh oauth-client.json (OAuth client ID tipe Desktop/ Web, redirect http://localhost:3000).
  const { OAuth2Client } = await import("google-auth-library");
  const fs = await import("node:fs");
  const raw = JSON.parse(fs.readFileSync("./oauth-client.json", "utf8"));
  const kred = raw.installed || raw.web;
  const oauth = new OAuth2Client(kred.client_id, kred.client_secret, "http://localhost:3000");
  if (fs.existsSync("./oauth-token.json")) {
    oauth.setCredentials(JSON.parse(fs.readFileSync("./oauth-token.json", "utf8")));
  } else {
    const url = oauth.generateAuthUrl({
      access_type: "offline",
      scope: ["https://www.googleapis.com/auth/spreadsheets", "https://www.googleapis.com/auth/drive"],
      prompt: "consent",
    });
    console.log("Buka URL ini di browser, login, setuju. Kamu akan diarahkan ke localhost:3000/?code=...");
    console.log("Salin nilai parameter code dari address bar, tempel di sini, tekan Enter:");
    console.log(url);
    const buf = await new Promise<string>((r) => process.stdin.once("data", (d) => r(d.toString().trim())));
    const code = buf.includes("code=") ? buf.split("code=")[1].split("&")[0] : buf;
    const { tokens } = await oauth.getToken(code);
    oauth.setCredentials(tokens);
    fs.writeFileSync("./oauth-token.json", JSON.stringify(tokens, null, 2));
    console.log("Token disimpan ke oauth-token.json (jangan commit).");
  }
  const sheets = google.sheets({ version: "v4", auth: oauth });
  const drive = google.drive({ version: "v3", auth: oauth });

  const meta = await drive.files.create({
    requestBody: { name: "DATABASE FOSIL TBM ALERT [TIRUAN]", mimeType: "application/vnd.google-apps.spreadsheet" },
    fields: "id",
  });
  const id = meta.data.id!;
  console.log("SPREADSHEET_ID:", id);

  const requests = [];
  for (let th = 2007; th <= 2026; th++) {
    requests.push({ addSheet: { properties: { title: String(th) } } });
  }
  await sheets.spreadsheets.batchUpdate({ spreadsheetId: id, requestBody: { requests } });

  const data = [
    { range: "2007!A1", values: [KOLOM, ...dataFiktif("2007")] },
  ];
  // valueRange per sheet
  const vr = [];
  for (let th = 2007; th <= 2026; th++) {
    vr.push({
      range: `${th}!A1`,
      values: [KOLOM, ...dataFiktif(String(th))],
    });
  }
  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: id,
    valueInputOption: "RAW",
    requestBody: { data: vr },
  });

  // Buat spreadsheet tiruan + bagikan ke service account (editor) + OAuth pemilik.
  const sheets2 = google.sheets({ version: "v4", auth: oauth });
  const drive2 = google.drive({ version: "v3", auth: oauth });
  const SA_EMAIL = JSON.parse(readFileSync("./service-account.json", "utf8")).client_email;
  await drive2.permissions.create({
    fileId: id,
    requestBody: { type: "user", role: "writer", emailAddress: SA_EMAIL },
  });
  console.log("Service account", SA_EMAIL, "diberi akses editor.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
