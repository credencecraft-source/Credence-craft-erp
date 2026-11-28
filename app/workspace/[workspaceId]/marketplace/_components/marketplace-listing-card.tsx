import Link from "next/link";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { MARKETPLACE_CATEGORY_OPTIONS, MARKETPLACE_PROVIDER_OPTIONS } from "@/lib/marketplace/marketplace-options";
import MarketplaceLifecycleAction from "./marketplace-lifecycle-action";

function optionLabel(options: readonly { value: string; label: string }[], value: string) {
  return options.find((option) => option.value === value)?.label ?? value;
}

function locationText(record: {
  location_city: string | null;
  location_state: string | null;
  location_country: string | null;
}) {
  return [record.location_city, record.location_state, record.location_country].filter(Boolean).join(", ");
}

export default function MarketplaceListingCard({
  workspaceId,
  listing,
  ownerMarketplaceAccountId,
  mode,
}: {
  workspaceId: string;
  listing: {
    id: string;
    provider_type: string;
    category: string;
    title: string;
    description: string;
    brand_name: string | null;
    minimum_order_quantity: { toString(): string } | null;
    unit: string | null;
    capacity_month: string | null;
    capacity_quantity: { toString(): string } | null;
    price: { toFixed(decimalPlaces: number): string } | null;
    currency: string;
    location_city: string | null;
    location_state: string | null;
    location_country: string | null;
    status: string;
    account: { display_name: string };
  };
  ownerMarketplaceAccountId?: string;
  mode?: "factory" | "order";
}) {
  const params = new URLSearchParams();
  if (ownerMarketplaceAccountId) params.set("marketplaceAccountId", ownerMarketplaceAccountId);
  if (mode) params.set("mode", mode);
  const search = params.size > 0 ? `?${params.toString()}` : "";
  const listingPath = `/workspace/${encodeURIComponent(workspaceId)}/marketplace/listings/${encodeURIComponent(listing.id)}${search}`;
  const location = locationText(listing);

  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{optionLabel(MARKETPLACE_CATEGORY_OPTIONS, listing.category)}</Badge>
        <Badge>Verified Marketplace account</Badge>
        <span className="text-xs font-medium text-[var(--erp-muted)]">
          {optionLabel(MARKETPLACE_PROVIDER_OPTIONS, listing.provider_type)}
        </span>
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <Link href={listingPath} className="block rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--erp-brand)]">
          <h2 className="text-lg font-semibold text-[var(--erp-text)]">{listing.title}</h2>
        </Link>
        <p className="line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-[var(--erp-text)]">
          {listing.description}
        </p>
      </div>
      <dl className="grid gap-3 border-t border-[var(--erp-border)] pt-4 text-sm sm:grid-cols-2">
        {listing.capacity_month && listing.capacity_quantity ? (
          <>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Capacity month</dt>
              <dd className="mt-1 font-medium text-[var(--erp-text)]">{listing.capacity_month}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Available capacity</dt>
              <dd className="mt-1 font-medium text-[var(--erp-text)]">{listing.capacity_quantity.toString()} {listing.unit}</dd>
            </div>
          </>
        ) : null}
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Price</dt>
          <dd className="mt-1 font-medium text-[var(--erp-text)]">
            {listing.price ? `${listing.price.toFixed(2)} ${listing.currency}` : "Price on request"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Minimum order</dt>
          <dd className="mt-1 font-medium text-[var(--erp-text)]">
            {listing.minimum_order_quantity && listing.unit
              ? `${listing.minimum_order_quantity.toString()} ${listing.unit}`
              : "Discuss with provider"}
          </dd>
        </div>
        {location ? (
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Location</dt>
            <dd className="mt-1 font-medium text-[var(--erp-text)]">{location}</dd>
          </div>
        ) : null}
      </dl>
      {listing.status !== "PUBLISHED" ? <Badge>{listing.status}</Badge> : null}
      {!ownerMarketplaceAccountId && listing.status === "PUBLISHED" ? (
        <div className="mt-auto flex gap-2">
          <Link href={listingPath} className="flex-1">
            <Button type="button" variant="secondary" className="w-full">View profile</Button>
          </Link>
          <Link href={listingPath} className="flex-1">
            <Button type="button" className="w-full">
              {mode === "order" ? "Accept capacity" : "Accept order"}
            </Button>
          </Link>
        </div>
      ) : null}
      {ownerMarketplaceAccountId && listing.status === "PUBLISHED" ? (
        <MarketplaceLifecycleAction
          workspaceId={workspaceId}
          marketplaceAccountId={ownerMarketplaceAccountId}
          recordId={listing.id}
          mode={mode ?? "factory"}
        />
      ) : null}
    </Card>
  );
}
