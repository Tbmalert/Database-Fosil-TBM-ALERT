"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function TombolKeluar() {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      size="sm"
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
