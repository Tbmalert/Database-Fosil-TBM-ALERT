"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { bolehKelolaAkun, bolehTulis, type Peran } from "@/lib/roles";
import { TombolKeluar } from "@/components/tombol-keluar";
import { cn } from "@/lib/utils";

const menu = [
  { href: "/", label: "Dashboard" },
  { href: "/cari", label: "Cari" },
  { href: "/data", label: "Data" },
  { href: "/terhapus", label: "Terhapus", admin: true },
  { href: "/akun", label: "Akun", superadmin: true },
  { href: "/log", label: "Log", superadmin: true },
  { href: "/profil", label: "Profil" },
] as const;

function aktif(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function menuUntuk(peran: Peran) {
  return menu.filter((m) => {
    if ("superadmin" in m && m.superadmin) return bolehKelolaAkun(peran);
    if ("admin" in m && m.admin) return bolehTulis(peran);
    return true;
  });
}

export function Header({ peran, email }: { peran: Peran; email: string }) {
  return (
    <header className="sticky top-0 z-20 bg-black text-white print:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <Link href="/" className="text-sm font-semibold tracking-tight">
          Database Fosil TBM ALERT
        </Link>
        <div className="flex items-center gap-3 md:hidden">
          <span className="max-w-[9rem] truncate text-xs text-white/60">{email}</span>
          <TombolKeluar gelap />
        </div>
        <span className="hidden max-w-[16rem] truncate text-xs text-white/60 md:block">
          {email} · {peran}
        </span>
      </div>
    </header>
  );
}

export function Nav({ peran }: { peran: Peran }) {
  const pathname = usePathname();
  const tampil = menuUntuk(peran);

  return (
    <>
      {/* Desktop: sidebar */}
      <aside className="hidden w-52 shrink-0 bg-black px-2 py-4 text-white md:block print:hidden">
        <nav className="space-y-0.5">
          {tampil.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className={cn(
                "flex min-h-11 items-center rounded-md px-3 text-sm",
                aktif(pathname, m.href)
                  ? "bg-white/10 font-semibold text-primary"
                  : "text-white/80 hover:bg-white/5 hover:text-white"
              )}
            >
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 border-t border-white/15 pt-3">
          <TombolKeluar gelap />
        </div>
      </aside>

      {/* HP: navigasi bawah, bisa digeser bila banyak menu */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex overflow-x-auto bg-black text-white md:hidden print:hidden">
        {tampil.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className={cn(
              "flex min-h-14 min-w-[4.5rem] flex-1 shrink-0 flex-col items-center justify-center text-xs",
              aktif(pathname, m.href) ? "font-semibold text-primary" : "text-white/70"
            )}
          >
            {m.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
