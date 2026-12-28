"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AkunRingkas } from "@/lib/akun";
import { bolehKelolaAkun, bolehKelolaAkunTulis, type Peran } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AkunPanel({ awal, peran }: { awal: AkunRingkas[]; peran: Peran }) {
  const router = useRouter();
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");
  const [baru, setBaru] = useState({ nama: "", nomorAlert: "", username: "", password: "", peran: "admin", jabatan: "anggota" });
  const [pwMassal, setPwMassal] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [cari, setCari] = useState("");
  const [edit, setEdit] = useState<AkunRingkas | null>(null);
  const [hapus, setHapus] = useState<AkunRingkas | null>(null);
  const [hapusLoading, setHapusLoading] = useState(false);

  const superadmin = bolehKelolaAkun(peran);
  const bolehTulisAkun = bolehKelolaAkunTulis(peran);

  const daftar = awal.filter((a) => {
    const q = cari.trim().toLowerCase();
    if (!q) return true;
    return (
      a.username.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      (a.nomorAlert || "").toLowerCase().includes(q) ||
      (a.jabatan || "").toLowerCase().includes(q)
    );
  });

  async function kirim(method: "POST" | "PATCH", body: unknown) {
    setPesan("");
    setGalat("");
    const res = await fetch("/api/akun", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setGalat(j.pesan || "Gagal menyimpan");
      return false;
    }
    setPesan(j.pesan || "Tersimpan.");
    router.refresh();
    return true;
  }

  async function buat(e: React.FormEvent) {
    e.preventDefault();
    if (await kirim("POST", baru)) setBaru({ nama: "", nomorAlert: "", username: "", password: "", peran: "admin", jabatan: "anggota" });
  }

  async function resetPassword(a: AkunRingkas) {
    const pw = window.prompt(`Password baru untuk ${a.username} (minimal 8 karakter):`);
    if (!pw) return;
    await kirim("PATCH", { uid: a.uid, password: pw });
  }

  async function hapusAkun() {
    if (!hapus) return;
    setHapusLoading(true);
    try {
      const res = await fetch(`/api/akun?uid=${hapus.uid}`, { method: "DELETE" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) setGalat(j.pesan || "Gagal menghapus");
      else setPesan(j.pesan || `Akun ${hapus.username} dihapus.`);
      setHapus(null);
      router.refresh();
    } finally {
      setHapusLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={buat} className="max-w-lg space-y-3 rounded-lg border bg-card p-4">
        <p className="font-medium">Buat akun baru</p>
        <div className="space-y-1.5">
          <Label htmlFor="nama">Nama</Label>
          <Input
            id="nama"
            value={baru.nama}
            onChange={(e) => setBaru({ ...baru, nama: e.target.value })}
            placeholder="Nama lengkap"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="nomorAlert">Nomor ALERT</Label>
          <Input
            id="nomorAlert"
            value={baru.nomorAlert}
            onChange={(e) => setBaru({ ...baru, nomorAlert: e.target.value })}
            placeholder="contoh: 2025//XXVII/02"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="username">Username {baru.nomorAlert.trim() ? "(opsional)" : "(wajib)"}</Label>
          <Input
            id="username"
            value={baru.username}
            onChange={(e) => setBaru({ ...baru, username: e.target.value })}
            autoCapitalize="none"
            disabled={Boolean(baru.nomorAlert.trim())}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password (min. 8)</Label>
          <Input
            id="password"
            type="text"
            value={baru.password}
            onChange={(e) => setBaru({ ...baru, password: e.target.value })}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="peran">Peran</Label>
          <select
            id="peran"
            value={baru.peran}
            onChange={(e) => setBaru({ ...baru, peran: e.target.value })}
            className="h-11 w-full rounded-md border border-input bg-card px-2"
          >
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
            <option value="superadmin">Super admin</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="jabatan">Jabatan</Label>
          <select
            id="jabatan"
            value={baru.jabatan}
            onChange={(e) => setBaru({ ...baru, jabatan: e.target.value })}
            className="h-11 w-full rounded-md border border-input bg-card px-2"
          >
            <option value="anggota">Anggota</option>
            <option value="koor">Koor</option>
            <option value="wabos">Wabos</option>
            <option value="bos">Bos</option>
          </select>
        </div>
        <Button type="submit">Buat akun</Button>
      </form>

      {/* Reset massal password akun ALERT */}
      <details className="rounded-md border border-border p-3">
        <summary className="cursor-pointer text-sm font-semibold">
          Reset password semua akun ALERT
        </summary>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Input
            placeholder="Password baru (min. 8)"
            value={pwMassal}
            onChange={(e) => setPwMassal(e.target.value)}
            className="h-9 max-w-[14rem]"
          />
          <Button
            size="sm"
            variant="outline"
            disabled={resetLoading || pwMassal.length < 8}
            onClick={async () => {
              if (!confirm(`Reset password SEMUA akun ALERT ke "${pwMassal}"?`)) return;
              setResetLoading(true);
              try {
                const res = await fetch("/api/akun/reset-alert", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ password: pwMassal }),
                });
                const j = await res.json().catch(() => ({}));
                if (res.ok) {
                  setPesan(`${j.direset} akun ALERT direset.`);
                  setPwMassal("");
                } else setGalat(j.pesan || "Gagal");
              } finally {
                setResetLoading(false);
              }
            }}
          >
            {resetLoading ? "Mereset…" : "Reset massal"}
          </Button>
        </div>
      </details>

      {galat && <p className="text-sm text-destructive">{galat}</p>}
      {pesan && <p className="text-sm text-green-700">{pesan}</p>}

      {/* Cari akun */}
      <Input
        placeholder="Cari akun terdaftar (nama, username, nomor)…"
        value={cari}
        onChange={(e) => setCari(e.target.value)}
        className="max-w-md"
      />

      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left">
            <tr>
              <th className="px-3 py-2 font-medium">Nama</th>
              <th className="px-3 py-2 font-medium">Nomor ALERT</th>
              <th className="px-3 py-2 font-medium">Username</th>
              <th className="px-3 py-2 font-medium">Peran</th>
              <th className="px-3 py-2 font-medium">Jabatan</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {daftar.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-sm text-muted-foreground">
                  Tidak ada akun yang cocok dengan "{cari}".
                </td>
              </tr>
            ) : (
              daftar.map((a) => (
              <tr key={a.uid} className="border-t align-top">
                <td className="px-3 py-2 font-medium">{a.username}</td>
                <td className="px-3 py-2 angka">{a.nomorAlert || "—"}</td>
                <td className="px-3 py-2 text-muted-foreground">{a.email.split("@")[0]}</td>
                <td className="px-3 py-2">
                  <select
                    value={a.peran ?? ""}
                    onChange={(e) => kirim("PATCH", { uid: a.uid, peran: e.target.value })}
                    disabled={!superadmin}
                    className="h-9 rounded-md border border-input bg-card px-2 disabled:opacity-50"
                  >
                    <option value="">— tanpa peran —</option>
                    <option value="viewer">Viewer</option>
                    <option value="admin">Admin</option>
                    <option value="superadmin">Super admin</option>
                  </select>
                </td>
                <td className="px-3 py-2">
                  <select
                    value={a.jabatan ?? "anggota"}
                    onChange={(e) => kirim("PATCH", { uid: a.uid, jabatan: e.target.value })}
                    className="h-9 rounded-md border border-input bg-card px-2"
                  >
                    <option value="anggota">Anggota</option>
                    <option value="koor">Koor</option>
                    <option value="wabos">Wabos</option>
                    <option value="bos">Bos</option>
                  </select>
                </td>
                <td className="px-3 py-2">{a.nonaktif ? "Nonaktif" : "Aktif"}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEdit(a)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => resetPassword(a)}>
                      Reset password
                    </Button>
                    {superadmin && (
                      <Button
                        size="sm"
                        variant={a.nonaktif ? "outline" : "destructive"}
                        onClick={() => kirim("PATCH", { uid: a.uid, nonaktif: !a.nonaktif })}
                      >
                        {a.nonaktif ? "Aktifkan" : "Nonaktifkan"}
                      </Button>
                    )}
                    {superadmin && (
                      <Button size="sm" variant="destructive" onClick={() => setHapus(a)}>
                        Hapus
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))
            )}
          </tbody>
        </table>
      </div>

      {/* Dialog edit akun */}
      {edit && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4" onClick={() => setEdit(null)}>
          <div
            className="w-full max-w-md space-y-3 rounded-lg border bg-card p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-medium">Edit akun: {edit.username}</p>
            <div className="space-y-1.5">
              <Label htmlFor="edit-nama">Nama</Label>
              <Input
                id="edit-nama"
                value={edit.username}
                onChange={(e) => setEdit({ ...edit, username: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-email">Email (Firebase)</Label>
              <Input id="edit-email" value={edit.email} disabled />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-nomor">Nomor ALERT</Label>
              <Input
                id="edit-nomor"
                value={edit.nomorAlert || ""}
                onChange={(e) => setEdit({ ...edit, nomorAlert: e.target.value })}
                placeholder="2025/XXVII/02"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-peran">Peran</Label>
              <select
                id="edit-peran"
                value={edit.peran ?? ""}
                onChange={(e) => setEdit({ ...edit, peran: (e.target.value || null) as Peran | null })}
                className="h-10 w-full rounded-md border border-input bg-card px-2"
              >
                <option value="">— tanpa peran —</option>
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
                <option value="superadmin">Super admin</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-jabatan">Jabatan</Label>
              <select
                id="edit-jabatan"
                value={edit.jabatan ?? "anggota"}
                onChange={(e) => setEdit({ ...edit, jabatan: e.target.value })}
                className="h-10 w-full rounded-md border border-input bg-card px-2"
              >
                <option value="anggota">Anggota</option>
                <option value="koor">Koor</option>
                <option value="wabos">Wabos</option>
                <option value="bos">Bos</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEdit(null)}>
                Batal
              </Button>
              <Button
                onClick={async () => {
                  const ok = await kirim("PATCH", {
                    uid: edit.uid,
                    nama: edit.username,
                    nomorAlert: edit.nomorAlert || "",
                    peran: edit.peran || "",
                    jabatan: edit.jabatan || "anggota",
                  });
                  if (ok) setEdit(null);
                }}
              >
                Simpan
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Dialog hapus akun */}
      {hapus && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4" onClick={() => setHapus(null)}>
          <div
            className="w-full max-w-md space-y-3 rounded-lg border border-destructive/40 bg-card p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-semibold text-destructive">Hapus akun {hapus.username}?</p>
            <p className="text-sm text-muted-foreground">
              Akun dihapus permanen dari Firebase dan tidak bisa login lagi. Data anggota di spreadsheet tidak ikut terhapus.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setHapus(null)}>
                Batal
              </Button>
              <Button variant="destructive" disabled={hapusLoading} onClick={hapusAkun}>
                {hapusLoading ? "Menghapus…" : "Ya, hapus"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
