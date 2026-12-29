import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Database Fosil TBM ALERT",
    short_name: "DATABASE FOSIL TBM ALERT",
    description: "Database anggota TBM ALERT",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#FAFAFA",
    theme_color: "#FAFAFA",
    lang: "id",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
