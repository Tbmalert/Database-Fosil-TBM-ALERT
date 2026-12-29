"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, Search, Database, Trash2, Users, ScrollText, Settings, User, Menu, X,
} from "lucide-react";
import { bolehKelolaAkun, bolehTulis, namaTampil, type Peran } from "@/lib/roles";
import { TombolKeluar } from "@/components/tombol-keluar";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoTbm } from "@/components/logo-tbm";
import { cn } from "@/lib/utils";

/**
 * Navigasi ala Seismos: sidebar di desktop; di HP bilah bawah tetap
 * (ikon + label pendek) dengan tombol Lainnya yang membuka lembar menu.
 */
const menu = [
  { href: "/dashboard", label: "Dashboard", short: "Beranda", icon: LayoutDashboard },
  { href: "/cari", label: "Cari", short: "Cari", icon: Search },
  { href: "/data", label: "Data", short: "Data", icon: Database },
  { href: "/terhapus", label: "Terhapus", short: "Terhapus", icon: Trash2, admin: true },
  { href: "/akun", label: "Akun", short: "Akun", icon: Users, superadmin: true },
  { href: "/log", label: "Log", short: "Log", icon: ScrollText, superadmin: true },
  { href: "/setting", label: "Setting", short: "Setting", icon: Settings, superadmin: true },
  { href: "/profil", label: "Profil", short: "Profil", icon: User },
] as const;

function aktif(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
}

function menuUntuk(peran: Peran) {
  return menu.filter((m) => {
    if ("superadmin" in m && m.superadmin) return bolehKelolaAkun(peran);
    if ("admin" in m && m.admin) return bolehTulis(peran);
    return true;
  });
}

export function Header({ peran, email, nama, jabatan }: { peran: Peran; email: string; nama: string; jabatan: string | null }) {
  const tampil = namaTampil(nama, jabatan);
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card print:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <LogoTbm size={32} priority />
          <span className="font-headline hidden text-sm font-bold tracking-tight sm:block">
            DATABASE FOSIL TBM ALERT
          </span>
        </Link>
        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <span className="max-w-[9rem] truncate text-xs text-muted-foreground">{tampil}</span>
          <TombolKeluar />
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <span className="hidden max-w-[16rem] truncate text-xs text-muted-foreground md:block">
            {tampil} · {peran}
          </span>
        </div>
      </div>
    </header>
  );
}

/** Bilah bawah HP: 4 menu utama + Lainnya (lembar grid). */
function NavBawah({ peran }: { peran: Peran }) {
  const pathname = usePathname();
  const [lainnya, setLainnya] = useState(false);
  const tampil = menuUntuk(peran);
  const utama = tampil.slice(0, 4);
  const lain = tampil.slice(4);
  const lainnyaAktif = lain.some((m) => aktif(pathname, m.href));

  return (
    <>
      <nav
        aria-label="Menu utama"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
      >
        {utama.map(({ href, short, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={aktif(pathname, href) ? "page" : undefined}
            className={cn(
              "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px]",
              aktif(pathname, href) ? "font-semibold text-primary" : "text-muted-foreground"
            )}
          >
            <Icon size={20} aria-hidden />
            {short}
          </Link>
        ))}
        <button
          onClick={() => setLainnya((v) => !v)}
          aria-expanded={lainnya}
          aria-controls="menu-lainnya"
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px]",
            lainnyaAktif || lainnya ? "font-semibold text-primary" : "text-muted-foreground"
          )}
        >
          {lainnya ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          Lainnya
        </button>
      </nav>

      {lainnya && (
        <div
          className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] top-0 z-40 md:hidden print:hidden"
          role="presentation"
          onClick={() => setLainnya(false)}
        >
          <div aria-hidden className="absolute inset-0 bg-black/40" />
          <div
            id="menu-lainnya"
            role="dialog"
            aria-modal="true"
            aria-label="Menu lainnya"
            className="absolute inset-x-0 bottom-0 max-h-full overflow-y-auto rounded-t-xl border-t border-border bg-card p-3 pb-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <p className="text-sm font-semibold">Menu lainnya</p>
              <button
                onClick={() => setLainnya(false)}
                aria-label="Tutup menu"
                className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {lain.map(({ href, short, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={aktif(pathname, href) ? "page" : undefined}
                  onClick={() => setLainnya(false)}
                  className={cn(
                    "flex min-h-20 min-w-0 flex-col items-center justify-center gap-1.5 rounded-lg border px-2 text-center text-xs",
                    aktif(pathname, href)
                      ? "border-primary bg-accent font-semibold text-primary"
                      : "border-border text-muted-foreground"
                  )}
                >
                  <Icon size={21} aria-hidden />
                  <span className="w-full truncate leading-tight">{short}</span>
                  <span className="sr-only">— {label}</span>
                </Link>
              ))}
            </div>
            <div className="mt-3 border-t border-border pt-3">
              <TombolKeluar />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function Nav({ peran }: { peran: Peran }) {
  const pathname = usePathname();
  const tampil = menuUntuk(peran);

  return (
    <>
      {/* Desktop: sidebar */}
      <aside className="hidden w-52 shrink-0 border-r border-border bg-card px-2 py-4 md:block print:hidden">
        <nav className="space-y-0.5">
          {tampil.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-h-10 items-center gap-2.5 rounded-md px-3 text-sm transition-colors",
                aktif(pathname, href)
                  ? "bg-accent font-semibold text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon size={17} aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 border-t border-border pt-3">
          <TombolKeluar />
        </div>
      </aside>

      {/* HP: bilah bawah ala Seismos */}
      <NavBawah peran={peran} />
    </>
  );
}
