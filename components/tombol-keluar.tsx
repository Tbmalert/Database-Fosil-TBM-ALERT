"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TombolKeluar({ gelap = false }: { gelap?: boolean }) {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      size="sm"
      className={cn(
        "border-white/20 bg-transparent text-white/80 hover:bg-white/10 hover:text-white",
        !gelap && "border-border bg-card text-foreground hover:bg-secondary"
      )}
      onClick={async () => {
        await fetch("/api/keluar", { method: "POST" });
        router.replace("/login");
        router.refresh();
      }}
    >
      Keluar
    </Button>
  );
}
