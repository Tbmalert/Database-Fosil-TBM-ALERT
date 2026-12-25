import Link from "next/link";
import { redirect } from "next/navigation";
import { sesiSekarang } from "@/lib/auth";
import { FormLogin } from "@/components/form-login";

export default async function LoginPage() {
  // Sudah login dan sesi masih sah → langsung ke dashboard.
  if (await sesiSekarang()) redirect("/dashboard");

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black p-4 text-white py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-18rem] h-[32rem] w-[52rem] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(closest-side, #ED5D3A, transparent)" }}
      />
      <div className="relative w-full max-w-sm py-2">
        <div className="mb-6 text-center">
          <Link
            href="/"
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-black"
          >
            A
          </Link>
          <h1 className="mt-3 text-xl font-semibold tracking-tight">Database Fosil TBM ALERT</h1>
          <p className="mt-0.5 text-sm text-white/60">Masuk untuk melanjutkan</p>
        </div>
        <FormLogin />
        <p className="mt-6 text-center text-xs text-white/35">
          Belum punya akun? Hubungi super admin.
        </p>
      </div>
    </main>
  );
}
