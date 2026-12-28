import { wajibSesi } from "@/lib/auth";
import { Header, Nav } from "@/components/nav";
import { ToastProvider } from "@/components/toast";

export default async function LayoutApl({ children }: { children: React.ReactNode }) {
  const sesi = await wajibSesi();
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col">
        <Header peran={sesi.peran} email={sesi.email} nama={sesi.nama} jabatan={sesi.jabatan} />
        <div className="flex flex-1">
          <Nav peran={sesi.peran} />
          <main className="min-w-0 flex-1 px-4 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-5 md:px-8 md:pb-10 md:pt-6 print:p-0">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
