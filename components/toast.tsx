"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { cn } from "@/lib/utils";

type Toast = { id: number; pesan: string; jenis: "ok" | "galat" };

const ToastCtx = createContext<(pesan: string, jenis?: "ok" | "galat") => void>(() => {});

/** Panggil `toast("Tersalin")` dari komponen client mana pun di bawah ToastProvider. */
export function useToast() {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [daftar, setDaftar] = useState<Toast[]>([]);

  const toast = useCallback((pesan: string, jenis: "ok" | "galat" = "ok") => {
    const id = Date.now() + Math.random();
    setDaftar((d) => [...d, { id, pesan, jenis }]);
    setTimeout(() => setDaftar((d) => d.filter((t) => t.id !== id)), 2500);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6 print:hidden"
      >
        {daftar.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto rounded-md border px-4 py-2 text-sm font-semibold shadow-lg",
              t.jenis === "ok"
                ? "border-border bg-card text-foreground"
                : "border-destructive/40 bg-destructive/10 text-destructive",
            )}
            role="status"
          >
            {t.pesan}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
