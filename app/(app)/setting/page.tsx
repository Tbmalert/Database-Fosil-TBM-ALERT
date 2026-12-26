import { wajibSesi } from "@/lib/auth";
import { bolehKelolaAkun } from "@/lib/roles";
import { daftarTahun, infoEnv } from "@/lib/sheets";
import { InitDataButton } from "@/components/init-data";

const LABEL_ENV: Record<string, string> = {
  NEXT_PUBLIC_FIREBASE_API_KEY: "Firebase API key (publik)",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "Firebase auth domain",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "Firebase project ID",
  FIREBASE_CLIENT_EMAIL: "Firebase client email",
  FIREBASE_PRIVATE_KEY: "Firebase private key",
  SHEETS_CLIENT_EMAIL: "Sheets client email",
  SHEETS_PRIVATE_KEY: "Sheets private key",
  SPREADSHEET_ID: "Spreadsheet ID",
  SERVICE_ACCOUNT_PATH: "Path service account (lokal)",
};

export default async function Setting() {
  const sesi = await wajibSesi();
  if (!bolehKelolaAkun(sesi.peran)) {
    return <p className="text-sm text-muted-foreground">Halaman ini hanya untuk super admin.</p>;
  }

  const env = infoEnv();
  let tahun: string[] = [];
  let galatTahun = "";
  try {
    tahun = await daftarTahun();
  } catch (e) {
    galatTahun = e instanceof Error ? e.message : "Gagal membaca daftar tahun";
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Setting</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Pengaturan server. Hanya super admin yang bisa membuka halaman ini.
      </p>

      {/* Init data */}
      <div className="mt-5">
        <InitDataButton />
      </div>

      {/* Daftar sheet tahun */}
      <div className="mt-4 rounded-xl border bg-card p-4">
        <p className="font-semibold">Sheet tahun terdata</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Sheet bernama 4 digit yang dibaca web. Tambahkan manual di spreadsheet bila ada tahun baru.
        </p>
        {galatTahun ? (
          <p className="mt-3 text-sm text-destructive">{galatTahun}</p>
        ) : tahun.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Belum ada sheet tahun.</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tahun.map((t) => (
              <span key={t} className="angka rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Environment */}
      <div className="mt-4 rounded-xl border bg-card p-4">
        <p className="font-semibold">Environment (.env)</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Status variabel server. Nilai rahasia ditampilkan sebagian saja. Untuk mengubah, edit
          environment di Vercel (atau file <code className="rounded bg-secondary px-1">.env.local</code> di
          lokal) lalu restart/redeploy — web tidak bisa mengubahnya langsung demi keamanan.
        </p>
        <dl className="mt-3 divide-y">
          {Object.entries(env).map(([k, v]) => (
            <div key={k} className="grid grid-cols-2 gap-3 py-2">
              <dt className="text-sm text-muted-foreground">{LABEL_ENV[k] ?? k}</dt>
              <dd className="angka break-all text-right text-sm font-semibold">
                <span className={v === "belum diisi" ? "text-destructive" : ""}>{v}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
