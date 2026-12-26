"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KOLOM, anggotaInputSchema, type AnggotaInput } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const KOSONG: AnggotaInput = Object.fromEntries(
  KOLOM.filter((k) => k !== "ID").map((k) => [k, ""])
) as AnggotaInput;

export function FormAnggota({
  tahun,
  id,
  awal,
  versiLama,
}: {
  tahun: string;
  id?: string;
  awal?: AnggotaInput;
  versiLama?: string;
}) {
  const router = useRouter();
  const [nilai, setNilai] = useState<AnggotaInput>(awal ?? KOSONG);
  const [galat, setGalat] = useState<Record<string, string[] | undefined>>({});
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);
  const [duplikat, setDuplikat] = useState<{ tahun: string; ID: string; nama: string }[] | null>(null);
  const [nomorGanda, setNomorGanda] = useState<{ tahun: string; ID: string; nama: string; nomor: string }[] | null>(null);

  // Peringatkan bila halaman ditinggalkan dengan isian belum disimpan.
  const kotor = JSON.stringify(nilai) !== JSON.stringify(awal ?? KOSONG);
  useEffect(() => {
    if (!kotor) return;
    const cegah = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", cegah);
    return () => window.removeEventListener("beforeunload", cegah);
  }, [kotor]);

  function ubah(k: keyof AnggotaInput, v: string) {
    setDuplikat(null);
    setNomorGanda(null);
    setNilai((n) => ({ ...n, [k]: v }));
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setPesan("");
    const cek = anggotaInputSchema.safeParse(nilai);
    if (!cek.success) {
      setGalat(cek.error.flatten().fieldErrors as Record<string, string[] | undefined>);
      return;
    }
    setGalat({});
    setLoading(true);
    try {
      if (!id && !duplikat && !nomorGanda) {
        const r = await fetch(
          `/api/cek-nama?q=${encodeURIComponent(cek.data["Nama Lengkap"])}&nomor=${encodeURIComponent(cek.data["Nomor ALERT"] ?? "")}`,
        );
        const c = await r.json().catch(() => ({}));
        if (c.nomorAlert?.length) {
          setNomorGanda(c.nomorAlert);
          return;
        }
        if (c.hasil?.length) {
          setDuplikat(c.hasil);
          return;
        }
      }

      const res = await fetch(id ? `/api/data/${tahun}/${id}` : `/api/data/${tahun}`, {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { data: cek.data, versiLama } : { data: cek.data }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (j.galat) setGalat(j.galat);
        setPesan(j.pesan || "Gagal menyimpan");
        return;
      }
      router.replace(`/data/${tahun}/${j.ID}`);
      router.refresh();
    } catch {
      setPesan("Gagal menyimpan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={simpan} className="mt-4 max-w-xl space-y-4">
      {KOLOM.filter((k) => k !== "ID").map((k) => {
        const e = galat[k];
        return (
          <div key={k} className="space-y-1.5">
            <Label htmlFor={k}>{k}</Label>
            {k === "Jenis Kelamin" ? (
              <select
                id={k}
                value={nilai[k]}
                onChange={(ev) => ubah(k, ev.target.value)}
                className="h-11 w-full rounded-md border border-input bg-card px-2"
              >
                <option value="">—</option>
                <option value="Laki Laki">Laki Laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            ) : (
              <Input
                id={k}
                value={nilai[k]}
                onChange={(ev) => ubah(k, ev.target.value)}
                placeholder={k === "Tanggal Lahir" ? "YYYY-MM-DD" : undefined}
                inputMode={k === "Nomor HP" ? "tel" : undefined}
                autoComplete="off"
              />
            )}
            {e && (
              <p className="text-sm text-destructive" role="alert">
                {e[0]}
              </p>
            )}
          </div>
        );
      })}

      {pesan && (
        <p className="text-sm text-destructive" role="alert">
          {pesan}
        </p>
      )}

      {nomorGanda && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-4" role="alert">
          <p className="font-semibold text-destructive">Nomor ALERT ini sudah dipakai:</p>
          <ul className="mt-1 space-y-0.5 text-sm">
            {nomorGanda.map((d) => (
              <li key={d.ID}>
                <span className="angka">{d.tahun}</span> · {d.nama} ·{" "}
                <span className="angka text-muted-foreground">{d.nomor}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted-foreground">
            Nomor ALERT seharusnya unik. Periksa lagi, atau perbaiki nomornya.
          </p>
          <div className="mt-3">
            <Button type="button" variant="outline" onClick={() => setNomorGanda(null)}>
              Perbaiki nomor
            </Button>
          </div>
        </div>
      )}

      {duplikat && !nomorGanda && (
        <div className="rounded-md border p-4" role="alert">
          <p className="font-semibold">Nama ini sudah ada:</p>
          <ul className="mt-1 space-y-0.5 text-sm">
            {duplikat.map((d) => (
              <li key={d.ID}>
                <span className="angka">{d.tahun}</span> · {d.nama} <span className="angka text-muted-foreground">({d.ID})</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted-foreground">
            Pastikan ini orang yang berbeda sebelum menyimpan.
          </p>
          <div className="mt-3 flex gap-2">
            <Button type="submit" disabled={loading}>
              Tetap simpan
            </Button>
            <Button type="button" variant="outline" onClick={() => setDuplikat(null)}>
              Batal
            </Button>
          </div>
        </div>
      )}

      {!duplikat && !nomorGanda && (
        <div className="flex gap-2 pt-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Menyimpan…" : id ? "Simpan perubahan" : "Simpan"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Batal
          </Button>
        </div>
      )}
    </form>
  );
}
