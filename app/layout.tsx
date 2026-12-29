import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SwRegister } from "@/components/sw-register";

export const metadata: Metadata = {
  title: "Database Fosil TBM ALERT",
  description: "Database anggota TBM ALERT",
  manifest: "/manifest.webmanifest",
  applicationName: "Database Fosil TBM ALERT",
  icons: {
    icon: [
      { url: "/tbm-48.png", sizes: "48x48", type: "image/png" },
      { url: "/tbm.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Database Fosil TBM ALERT",
    description: "Pusat data dan arsip anggota TBM ALERT FKIK UMY",
    siteName: "DATABASE FOSIL TBM ALERT",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Database Fosil TBM ALERT" }],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Database Fosil TBM ALERT",
    description: "Pusat data dan arsip anggota TBM ALERT FKIK UMY",
    images: ["/og.png"],
  },
  appleWebApp: {
    capable: true,
    title: "DATABASE FOSIL TBM ALERT",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#09090B",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('tema')!=='terang')document.documentElement.classList.add('dark')}catch(e){document.documentElement.classList.add('dark')}`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&family=Fira+Code:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
