"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

/** Tombol ganti tema terang/gelap; disimpan di localStorage. */
export function ThemeToggle() {
  const [gelap, setGelap] = useState(true);

  useEffect(() => {
    const awal = localStorage.getItem("tema") !== "terang";
    setGelap(awal);
    document.documentElement.classList.toggle("dark", awal);
  }, []);

  function toggle() {
    const baru = !gelap;
    setGelap(baru);
    document.documentElement.classList.toggle("dark", baru);
    localStorage.setItem("tema", baru ? "gelap" : "terang");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={gelap ? "Tema terang" : "Tema gelap"}
      className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
    >
      {gelap ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  );
}
