import Link from "next/link";
import { sesiSekarang } from "@/lib/auth";

const FITUR = [
  {
    judul: "Satu sumber data",
    isi: "Semua anggota tersimpan rapi per tahun angkatan di Google Sheets. Tidak lagi berantakan di file lepas.",
    ikon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden>
        <ellipse cx="10" cy="4.5" rx="6.5" ry="2.5" />
        <path d="M3.5 8c0 1.4 2.9 2.5 6.5 2.5S16.5 9.4 16.5 8v2.5c0 1.4-2.9 2.5-6.5 2.5S3.5 11.9 3.5 10.5V8Z" opacity=".7" />
        <path d="M3.5 13.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V16c0 1.4-2.9 2.5-6.5 2.5S3.5 17.4 3.5 16v-2.5Z" opacity=".4" />
      </svg>
    ),
  },
  {
    judul: "Cari dalam hitungan detik",
    isi: "Ketik nama, temukan orangnya di semua tahun sekaligus. Lengkap dengan nomor HP, alamat, dan kesibukan terkini.",
    ikon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden>
        <circle cx="9" cy="9" r="5.5" />
        <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    judul: "Aman dan tercatat",
    isi: "Login per akun dengan peran masing-masing. Setiap perubahan data dan aktivitas masuk tercatat di log.",
    ikon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden>
        <path
          fillRule="evenodd"
          d="M10 1.5 2.5 5v5c0 4.2 3.2 7.6 7.5 8.5 4.3-.9 7.5-4.3 7.5-8.5V5L10 1.5Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
];

const LANGKAH = [
  { n: "1", judul: "Minta akses", isi: "Hubungi super admin untuk mendapatkan username dan password." },
  { n: "2", judul: "Masuk", isi: "Login pakai username atau nomor HP yang terdaftar." },
  { n: "3", judul: "Terhubung lagi", isi: "Cari teman lama, hubungi lewat WhatsApp, atau perbarui datamu." },
];

const STATISTIK = [
  { angka: "2007", label: "angkatan pertama" },
  { angka: "18+", label: "tahun data terjaga" },
  { angka: "1", label: "sumber kebenaran" },
];

export default async function Landing() {
  const sesi = await sesiSekarang();
  const masuk = sesi ? "/dashboard" : "/login";

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-20 border-b border-border bg-white/85 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-lg font-bold text-white">
              A
            </span>
            <span className="font-headline text-sm font-bold tracking-tight">Fosil ALERT</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#fitur" className="transition hover:text-primary">Fitur</a>
            <a href="#cara" className="transition hover:text-primary">Cara kerja</a>
            <a href="#mulai" className="transition hover:text-primary">Mulai</a>
          </nav>
          <Link
            href={masuk}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
          >
            {sesi ? "Buka dashboard" : "Masuk"}
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-20rem] h-[36rem] w-[60rem] -translate-x-1/2 rounded-full opacity-[0.07] blur-3xl"
          style={{ background: "radial-gradient(closest-side, #2563EB, transparent)" }}
        />
        <div className="container relative flex flex-col items-center py-14 text-center md:py-20">
          <span className="rounded-full border border-border bg-secondary px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
            Database alumni TBM ALERT
          </span>
          <h1 className="mt-5 max-w-3xl text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-4xl md:text-[2.5rem]">
            Temuan lama, terjaga{" "}
            <span className="text-primary">selamanya</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
            Satu tempat untuk mencari, menghubungi, dan merawat data anggota TBM ALERT dari
            tahun ke tahun. Rapi, aman, dan bisa diakses dari mana saja.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={masuk}
              className="rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              {sesi ? "Buka dashboard" : "Masuk ke database"}
            </Link>
            <a
              href="#fitur"
              className="rounded-md border border-primary bg-white px-6 py-3 text-sm font-semibold text-primary transition hover:bg-accent"
            >
              Lihat fitur
            </a>
          </div>

          {/* Mockup dashboard */}
          <div className="mt-14 w-full max-w-3xl rounded-2xl border border-border bg-white p-2 shadow-[0_4px_12px_rgba(0,0,0,0.06)]">
            <div className="relative overflow-hidden rounded-xl border border-border bg-white p-4 text-left">
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
              <div className="flex items-center gap-1.5 pb-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { l: "Total anggota", v: "1.248" },
                  { l: "Tahun terdata", v: "18" },
                  { l: "Ulang tahun", v: "9" },
                ].map((k) => (
                  <div key={k.l} className="rounded-md border border-border bg-secondary p-3">
                    <p className="text-[10px] text-muted-foreground">{k.l}</p>
                    <p className="angka mt-0.5 text-lg font-bold">{k.v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2 space-y-1.5">
                {[
                  ["2007", "██████████", "142"],
                  ["2015", "████████████████", "230"],
                  ["2022", "██████████████████████", "318"],
                ].map(([t, bar, n]) => (
                  <div key={t} className="flex items-center gap-3 rounded-md border border-border bg-white px-3 py-2">
                    <span className="angka w-10 text-xs font-semibold">{t}</span>
                    <span className="flex-1 text-[10px] tracking-tighter text-primary">{bar}</span>
                    <span className="angka text-xs text-muted-foreground">{n}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistik */}
      <section className="border-y border-border bg-white">
        <div className="container grid grid-cols-3 divide-x divide-border">
          {STATISTIK.map((s) => (
            <div key={s.label} className="px-4 py-8 text-center">
              <p className="angka text-2xl font-extrabold md:text-4xl">{s.angka}</p>
              <p className="mt-1 text-xs text-muted-foreground md:text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Fitur */}
      <section id="fitur" className="container py-20 md:py-28">
        <h2 className="max-w-lg text-2xl font-bold tracking-tight md:text-3xl">
          Semua yang dibutuhkan untuk merawat data alumni
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Dirancang untuk pengelola organisasi: sederhana di HP, lengkap di desktop.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {FITUR.map((f) => (
            <div
              key={f.judul}
              className="rounded-lg border border-border bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
                {f.ikon}
              </span>
              <h3 className="mt-4 font-headline text-lg font-semibold">{f.judul}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.isi}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cara kerja */}
      <section id="cara" className="border-t border-border bg-white py-20 md:py-28">
        <div className="container">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Tiga langkah, langsung terhubung</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {LANGKAH.map((l) => (
              <div key={l.n} className="relative">
                <span className="angka flex h-11 w-11 items-center justify-center rounded-full border border-primary bg-accent text-base font-bold text-primary">
                  {l.n}
                </span>
                <h3 className="mt-4 font-headline font-semibold">{l.judul}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{l.isi}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA akhir */}
      <section id="mulai" className="container py-20 text-center md:py-28">
        <h2 className="mx-auto max-w-xl text-2xl font-bold tracking-tight md:text-3xl">
          Jangan biarkan data Alumni tercecer
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Masuk sekarang dan lihat seluruh data anggota dalam satu tempat.
        </p>
        <Link
          href={masuk}
          className="mt-8 inline-block rounded-md bg-primary px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
        >
          {sesi ? "Buka dashboard" : "Masuk sekarang"}
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white py-10">
        <div className="container flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} Database Fosil TBM ALERT</p>
          <p>Dibuat untuk alumni, dikelola dengan hati.</p>
        </div>
      </footer>
    </main>
  );
}
