import Link from "next/link";
import type { Peran } from "@/lib/roles";
import { TombolKeluar } from "@/components/tombol-keluar";

const menu = [
  { href: "/", label: "Dashboard" },
  { href: "/data", label: "Data" },
  { href: "/akun", label: "Akun", superadmin: true },
  { href: "/profil", label: "Profil" },
] as const;

export function Nav({ peran, email }: { peran: Peran; email: string }) {
  const tampil = menu.filter((m) => !("superadmin" in m) || peran === "superadmin");

  return (
    <>
      {/* Desktop: sidebar */}
      <aside className="hidden md:flex md:w-56 md:flex-col md:border-r md:bg-card md:px-3 md:py-4">
        <p className="px-2 text-sm font-semibold">Database Fosil</p>
        <p className="mb-4 px-2 text-xs text-muted-foreground">TBM ALERT</p>
        <nav className="flex-1 space-y-1">
          {tampil.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="flex min-h-11 items-center rounded-md px-3 text-sm hover:bg-secondary"
            >
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="space-y-2 border-t pt-3">
          <p className="truncate px-2 text-xs text-muted-foreground">{email}</p>
          <TombolKeluar />
        </div>
      </aside>

      {/* HP: navigasi bawah */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t bg-card md:hidden">
        {tampil.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className="flex min-h-14 flex-1 flex-col items-center justify-center text-xs text-muted-foreground"
          >
            {m.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
