"use client";

import { useEffect } from "react";

/** Daftarkan service worker agar aplikasi bisa dipasang & jalan offline. */
export function SwRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* pendaftaran gagal diabaikan (mis. mode privat) */
      });
    }
  }, []);
  return null;
}
