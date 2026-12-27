import Link from "next/link";
import Image from "next/image";
import { sesiSekarang } from "@/lib/auth";

/**
 * Landing page — replika persis "Landing page database TBM ALERT.html":
 * latar #141414, foto latihan grayscale, overlay gelap, radial gradient aksen,
 * garis diagonal, logo bulat, judul ALERT DATABASE, tombol Masuk, footer.
 * Tanpa navbar, tanpa section tambahan — satu layar penuh seperti desain aslinya.
 */
export default async function Landing() {
  const sesi = await sesiSekarang();
  const masuk = sesi ? "/dashboard" : "/login";

  return (
    <div
      className="relative flex min-h-screen flex-col items-center overflow-hidden text-center"
      style={{ background: "#141414", color: "#FFFFFF", padding: "32px 24px" }}
    >
      {/* Latar foto: grayscale + kontras, persis aslinya */}
      <div className="absolute inset-0" style={{ filter: "grayscale(1) contrast(1.1)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/landing-hero.jpg"
          alt="Anggota TBM ALERT berlatih evakuasi korban dengan tandu"
          style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
        />
      </div>

      {/* Overlay gelap */}
      <div className="pointer-events-none absolute inset-0" style={{ background: "rgba(10,10,10,0.66)" }} />

      {/* Radial gradient aksen merah di dua pojok */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 85% 10%, rgba(237,93,74,0.45), transparent 45%), radial-gradient(circle at 10% 95%, rgba(237,93,74,0.30), transparent 40%)",
        }}
      />

      {/* Garis diagonal tipis */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "repeating-linear-gradient(135deg, transparent 0 38px, rgba(237,93,74,0.10) 38px 39px)",
        }}
      />

      {/* Konten tengah */}
      <main
        className="relative z-10 flex flex-1 flex-col items-center justify-center"
        style={{ gap: 20, maxWidth: 520 }}
      >
        {/* Logo bulat di latar hitam — sesuai gaya logo komponen */}
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: "50%",
            background: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <Image src="/tbm-96.png" alt="Logo TBM ALERT" width={80} height={80} priority />
        </div>

        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.14em", color: "#ED5D4A" }}>
          TBM ALERT FKIK UMY
        </div>

        <h1 style={{ margin: 0, fontSize: 40, lineHeight: 1.15, letterSpacing: "-0.02em" }}>
          ALERT DATABASE
        </h1>

        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: "#D4D4D4" }}>
          Pusat data dan arsip TBM ALERT FKIK UMY
        </p>

        <Link
          href={masuk}
          style={{
            marginTop: 12,
            padding: "14px 40px",
            borderRadius: 8,
            background: "#ED5D4A",
            color: "#141414",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          {sesi ? "Buka dashboard" : "Masuk"}
        </Link>

        <a href="https://www.tbmalert.com" style={{ fontSize: 14, color: "#D4D4D4" }}>
          tbmalert.com
        </a>
      </main>

      {/* Footer */}
      <footer className="relative z-10" style={{ fontSize: 12, color: "#BDBDBD" }}>
        Asy-Syifaa’ Life Emergency Rescue Team
      </footer>
    </div>
  );
}
