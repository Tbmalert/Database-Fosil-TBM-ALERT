import { sesiApi } from "@/lib/auth";
import { daftarTahunTampil, bacaBanyakTahun, SheetError } from "@/lib/sheets";
import { tampilHp } from "@/lib/hp";

/** GET /api/cari?q= → cari nama di semua tahun tampil (semua peran). */
export async function GET(req: Request) {
  const s = await sesiApi();
  if (s instanceof Response) return s;
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().toLowerCase();
  if (q.length < 2) return Response.json({ pesan: "Isi minimal 2 huruf." }, { status: 400 });

  try {
    const tahun = await daftarTahunTampil();
    const semua = await bacaBanyakTahun(tahun);
    const hasil = tahun
      .map((t) => ({
        tahun: t,
        anggota: (semua.get(t) ?? [])
          .filter(
            (a) =>
              a.ID !== "" &&
              (a["Nama Lengkap"].toLowerCase().includes(q) ||
                a["Nama Panggilan"].toLowerCase().includes(q))
          )
          .map((a) => ({
            ID: a.ID,
            nama: a["Nama Lengkap"],
            ket: [a["Nama Panggilan"], a["Homebase coas saat ini"]].filter(Boolean).join(" · "),
            hp: tampilHp(a["Nomor HP"]),
          })),
      }))
      .filter((x) => x.anggota.length > 0);
    return Response.json({ total: hasil.reduce((n, x) => n + x.anggota.length, 0), hasil });
  } catch (e) {
    const status = e instanceof SheetError ? e.status : 500;
    return Response.json({ pesan: e instanceof Error ? e.message : "Data gagal dimuat" }, { status });
  }
}
