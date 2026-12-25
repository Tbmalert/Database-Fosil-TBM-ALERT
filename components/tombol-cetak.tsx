"use client";

import { Button } from "@/components/ui/button";

/** Buka dialog cetak browser (Ctrl+P). */
export function TombolCetak() {
  return (
    <Button variant="outline" size="sm" onClick={() => window.print()} className="print:hidden">
      Cetak
    </Button>
  );
}
