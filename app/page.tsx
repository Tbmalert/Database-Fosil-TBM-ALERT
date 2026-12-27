import Link from "next/link";
import Image from "next/image";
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
      <header className="sticky top-0 z-20 border-b border-border bg-card/85 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/tbm-48.png" alt="Logo TBM ALERT" width={36} height={36} priority className="h-9 w-9" />
            <span className="font-headline text-sm font-bold tracking-tight">Fosil ALERT</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#fitur" className="transition hover:text-primary">Fitur</a>
            <a href="#cara" className="transition hover:text-primary">Cara kerja</a>
            <a href="#mulai" className="transition hover:text-primary">Mulai</a>
          </nav>
          <Link
            href={masuk}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#ED5D4A]"
          >
            {sesi ? "Buka dashboard" : "Masuk"}
          </Link>
        </div>
      </header>

      {/* Hero — ala landing page TBM ALERT: foto full-bleed, overlay gelap, aksen merah */}
      <section className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center overflow-hidden text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/landing-hero.jpg"
          alt="Anggota TBM ALERT berlatih evakuasi korban dengan tandu"
          className="absolute inset-0 h-full w-full object-cover contrast-110 grayscale"
        />
        <div className="absolute inset-0 bg-black/70" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 85% 10%, rgba(237,93,74,0.45), transparent 45%), radial-gradient(circle at 10% 95%, rgba(237,93,74,0.30), transparent 40%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "repeating-linear-gradient(135deg, transparent 0 38px, rgba(237,93,74,0.08) 38px 39px)",
          }}
        />
        <div className="relative flex flex-col items-center gap-5 px-6 py-20">
          <Image
            src="/tbm-96.png"
            alt="Logo TBM ALERT"
            width={96}
            height={96}
            priority
            className="h-24 w-24 rounded-full bg-[#EFEDEC] object-contain p-1.5"
          />
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-primary">
            TBM ALERT FKIK UMY
          </p>
          <h1 className="max-w-xl text-4xl font-extrabold leading-[1.15] tracking-tight text-white md:text-5xl">
            ALERT DATABASE
          </h1>
          <p className="max-w-md text-[17px] leading-relaxed text-white/80">
            Pusat data dan arsip TBM ALERT FKIK UMY
          </p>
          <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
            <Link
              href={masuk}
              className="rounded-md bg-primary px-10 py-3.5 text-sm font-bold text-[#141414] transition hover:bg-[#ED5D4A]"
            >
              {sesi ? "Buka dashboard" : "Masuk"}
            </Link>
            <a href="#fitur" className="text-sm text-white/80 transition hover:text-white">
              Lihat fitur
            </a>
          </div>
        </div>
        <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-white/70">
          Asy-Syifaa’ Life Emergency Rescue Team
        </p>
      </section>

      {/* Statistik */}
      <section className="border-y border-border bg-card">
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
              className="rounded-lg border border-border bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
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
      <section id="cara" className="border-t border-border bg-card py-20 md:py-28">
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
          className="mt-8 inline-block rounded-md bg-primary px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#ED5D4A]"
        >
          {sesi ? "Buka dashboard" : "Masuk sekarang"}
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-10">
        <div className="container flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} Database Fosil TBM ALERT</p>
          <p>Dibuat untuk alumni, dikelola dengan hati.</p>
        </div>
      </footer>
    </main>
  );
}
