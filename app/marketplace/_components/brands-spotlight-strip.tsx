"use client";

import Link from "next/link";
import { ArrowUpRight, BadgeCheck, MapPin } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { formatMarketplaceLocation } from "./marketplace-types";

function titleCase(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase());
}

export type BrandSpotlight = {
  id: string;
  displayName: string;
  specializations: string | null;
  orderCount: number;
  orderIds: string[];
  city: string | null;
  state: string | null;
  country: string | null;
  companyProfile: string | null;
  certifications: string | null;
};

export default function BrandsSpotlightStrip({
  brands,
}: {
  brands: BrandSpotlight[];
}) {
  if (brands.length === 0) {
    return (
      <section className="marketplace-empty-state rounded-2xl px-6 py-12 text-center" aria-label="No matching brands">
        <p className="marketplace-muted text-sm">No matching orders. Try another search or clear the current filters.</p>
      </section>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {brands.map((brand) => {
        const name = titleCase(brand.displayName);
        const initials = brand.displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
        const location = formatMarketplaceLocation(brand.city, brand.state, brand.country);

        return (
          <Card key={brand.id} className="marketplace-card marketplace-listing-card marketplace-order-brand-card relative flex min-w-0 flex-col p-0">
            <Link
              href={`/marketplace/brands/${encodeURIComponent(brand.id)}`}
              className="marketplace-listing-card-link marketplace-brand-profile-link marketplace-order-brand-card-link z-10 flex min-h-48 flex-col justify-between gap-5 rounded-2xl p-5 sm:p-6"
              aria-label={`View ${name} brand details`}
            >
              <div className="flex items-start justify-between gap-4">
                <span aria-hidden="true" className="marketplace-medallion marketplace-order-brand-monogram flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-semibold">
                  {initials || "BR"}
                </span>
                <span aria-hidden="true" className="marketplace-order-brand-arrow flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                  <ArrowUpRight className="marketplace-card-arrow h-4 w-4" />
                </span>
              </div>
              <div className="min-w-0">
                <Badge className="marketplace-badge marketplace-badge--verified">
                  <BadgeCheck className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                  Verified brand
                </Badge>
                <h3 className="marketplace-subheading mt-3 line-clamp-2 break-words">{name}</h3>
                <p className="marketplace-muted mt-2 flex items-center gap-1.5 text-xs">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{location || "Location not listed"}</span>
                </p>
              </div>
            </Link>
          </Card>
        );
      })}
    </div>
  );
}
