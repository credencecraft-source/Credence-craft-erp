import Image from "next/image";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utilities/utility-helpers";

export default function MarketplaceFactoryCatalogPhoto({
  src,
  alt,
  className = "",
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden rounded-xl border border-[var(--erp-border)] bg-[var(--erp-surface-soft)]", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized
          className="object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-[var(--erp-muted)]">
          <ImageOff className="h-8 w-8" aria-hidden="true" />
          <span className="sr-only">No product photo</span>
        </div>
      )}
    </div>
  );
}
