import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { sesiSekarang } from "@/lib/auth";
import { FormLogin } from "@/components/form-login";

export default async function LoginPage() {
  // Sudah login dan sesi masih sah → langsung ke dashboard.
  if (await sesiSekarang()) redirect("/dashboard");

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4 py-10 text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-18rem] h-[32rem] w-[52rem] -translate-x-1/2 rounded-full opacity-[0.08] blur-3xl"
        style={{ background: "radial-gradient(closest-side, #ED5D4A, transparent)" }}
      />
      <div className="relative w-full max-w-sm py-2">
        <div className="mb-6 text-center">
          <Link href="/" className="mx-auto block h-12 w-12">
            <Image src="/tbm-48.png" alt="Logo TBM ALERT" width={48} height={48} priority className="h-12 w-12" />
          </Link>
          <h1 className="font-headline mt-3 text-xl font-bold tracking-tight">Database Fosil TBM ALERT</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Masuk untuk melanjutkan</p>
        </div>
        <FormLogin />
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Belum punya akun? Hubungi super admin.
        </p>
      </div>
    </main>
  );
}
