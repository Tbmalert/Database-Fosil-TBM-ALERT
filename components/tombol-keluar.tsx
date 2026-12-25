"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TombolKeluar({ gelap = false }: { gelap?: boolean }) {
  const router = useRouter();
  return (
    <Button
      variant={gelap ? "ghost" : "outline"}
      size="sm"
      className={cn(gelap && "text-white/80 hover:bg-white/10 hover:text-white")}
      onClick={async () => {
        await fetch("/api/session", { method: "DELETE" });
        router.replace("/login");
        router.refresh();
      }}
    >
      Keluar
    </Button>
  );
}
