"use client";

import Link from "next/link";
import { BadgeCheck, ArrowRight } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

function titleCase(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase());
}

export type BrandSpotlight = {
  id: string;
  displayName: string;
  specializations: string | null;
  orderCount: number;
  orderIds: string[];
};

export default function BrandsSpotlightStrip({
  brands,
  onViewOrders,
}: {
  brands: BrandSpotlight[];
  onViewOrders: (brand: BrandSpotlight) => void;
}) {
  if (brands.length === 0) return null;

  return (
    <section aria-labelledby="brand-spotlight-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="marketplace-eyebrow">Brand spotlight</p>
          <h2 id="brand-spotlight-heading" className="marketplace-section-heading">Verified brands with open demand</h2>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {brands.map((brand) => (
          <article key={brand.id} className="marketplace-card flex min-w-0 items-center gap-4 rounded-2xl p-5">
            <Link href={`/marketplace/brands/${encodeURIComponent(brand.id)}`} className="marketplace-brand-profile-link flex min-w-0 flex-1 items-center gap-4 rounded-xl">
              <div aria-hidden="true" className="marketplace-medallion flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold">
                {brand.displayName.trim().slice(0, 2).toUpperCase() || "BR"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate font-semibold">{titleCase(brand.displayName)}</h3>
                  <Badge className="marketplace-badge marketplace-badge--verified"><BadgeCheck className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />Verified</Badge>
                </div>
                <p className="marketplace-muted mt-1 line-clamp-1 text-sm">{brand.specializations ? titleCase(brand.specializations) : "Apparel brand"}</p>
                <p className="marketplace-muted mt-1 text-xs">{brand.orderCount} open order{brand.orderCount === 1 ? "" : "s"}</p>
              </div>
            </Link>
            <Button type="button" variant="ghost" size="sm" className="marketplace-button marketplace-button--quiet shrink-0" aria-label={`View ${titleCase(brand.displayName)} orders`} onClick={() => onViewOrders(brand)}>
              View orders <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
