import { wajibSesi } from "@/lib/auth";
import { Nav } from "@/components/nav";

export default async function LayoutApl({ children }: { children: React.ReactNode }) {
  const sesi = await wajibSesi();
  return (
    <div className="md:flex md:min-h-screen">
      <Nav peran={sesi.peran} email={sesi.email} />
      <main className="flex-1 p-4 pb-24 md:p-8 md:pb-8">{children}</main>
    </div>
  );
}
