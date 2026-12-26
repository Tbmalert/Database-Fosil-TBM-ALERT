import { sesiApi } from "@/lib/auth";
import { bacaTahun, SheetError } from "@/lib/sheets";
import { tahunSchema, idSchema } from "@/lib/schema";
import QRCode from "qrcode";

/** GET /api/qr?tahun=2022&id=10 → data URL QR menuju detail anggota. */
export async function GET(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  const url = new URL(req.url);
  const tahun = url.searchParams.get("tahun") ?? "";
  const id = url.searchParams.get("id") ?? "";
  if (!tahunSchema.safeParse(tahun).success || !idSchema.safeParse(id).success) {
    return Response.json({ pesan: "Tahun atau ID tidak valid" }, { status: 400 });
  }
  try {
    const list = await bacaTahun(tahun);
    const ada = list.some((a) => a.ID === id);
    if (!ada) return Response.json({ pesan: "Data tidak ditemukan" }, { status: 404 });
    const dataUrl = await QRCode.toDataURL(`${url.origin}/data/${tahun}/${id}`, {
      margin: 1,
      width: 220,
    });
    return Response.json({ qr: dataUrl });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
