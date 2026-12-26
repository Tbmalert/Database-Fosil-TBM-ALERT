import { sesiApi } from "@/lib/auth";
import { bacaTahun, SheetError } from "@/lib/sheets";
import { tahunSchema, type Anggota } from "@/lib/schema";
import QRCode from "qrcode";

/** GET /api/kartu?tahun=2022[&id=x] → halaman kartu anggota siap cetak. */
export async function GET(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  const url = new URL(req.url);
  const tahun = url.searchParams.get("tahun") ?? "";
  const id = url.searchParams.get("id") ?? "";
  if (!tahunSchema.safeParse(tahun).success) return Response.json({ pesan: "Tahun tidak valid" }, { status: 400 });

  try {
    const list = await bacaTahun(tahun);
    const pilih = id ? list.filter((a) => a.ID === id) : list;
    if (pilih.length === 0) return Response.json({ pesan: "Data tidak ditemukan" }, { status: 404 });

    const kartu = await Promise.all(
      pilih.map(async (a) => ({
        nama: a["Nama Lengkap"],
        nomor: a["Nomor ALERT"],
        divisi: a["Divisi/Jabatan Terakhir"],
        qr: await QRCode.toDataURL(`${url.origin}/data/${tahun}/${a.ID}`, {
          margin: 1,
          width: 220,
        }),
      }))
    );

    const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<title>Kartu anggota ${tahun}</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 12mm; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8mm; }
  .kartu { border: 1px solid #ddd; border-radius: 10px; padding: 6mm; display: flex; gap: 5mm; align-items: center; page-break-inside: avoid; }
  .info { flex: 1; }
  .nama { font-weight: 700; font-size: 1.05rem; }
  .nomor { font-variant-numeric: tabular-nums; color: #555; font-size: .9rem; }
  .divisi { color: #777; font-size: .8rem; margin-top: 2px; }
  img { width: 22mm; height: 22mm; }
  @media print { .noprint { display: none; } body { margin: 5mm; } }
</style></head>
<body>
  <button class="noprint" onclick="print()">Cetak</button>
  <div class="grid">
    ${kartu
      .map(
        (k) => `<div class="kartu">
      <div class="info">
        <div class="nama">${k.nama}</div>
        <div class="nomor">${k.nomor}</div>
        ${k.divisi ? `<div class="divisi">${k.divisi}</div>` : ""}
      </div>
      <img src="${k.qr}" alt="QR ${k.nama}">
    </div>`
      )
      .join("\n")}
  </div>
</body></html>`;

    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
