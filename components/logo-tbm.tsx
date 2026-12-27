"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Logo TBM yang terbaca di tema terang maupun gelap.
 * Logo aslinya merah transparan — di latar hitam tetap kontras di kedua tema,
 * jadi cukup satu lingkaran hitam tanpa latar putih.
 */
export function LogoTbm({
  size = 32,
  className,
  priority = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-black ring-1 ring-black/10 dark:ring-white/10",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src="/tbm-48.png"
        alt="Logo TBM ALERT"
        width={size}
        height={size}
        priority={priority}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
