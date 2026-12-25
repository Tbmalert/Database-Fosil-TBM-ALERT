import { redirect } from "next/navigation";
import { sesiSekarang } from "@/lib/auth";
import { FormLogin } from "@/components/form-login";

export default async function LoginPage() {
  // Sudah login dan sesi masih sah → langsung ke dashboard.
  if (await sesiSekarang()) redirect("/");

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-semibold">Database Fosil TBM ALERT</h1>
          <p className="mt-1 text-sm text-muted-foreground">Masuk untuk melanjutkan</p>
        </div>
        <FormLogin />
      </div>
    </main>
  );
}
