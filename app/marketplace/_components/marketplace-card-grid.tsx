"use client";

import Button from "@/components/ui/Button";
import type { MarketplaceMode, PublicMarketplaceRecord } from "./marketplace-types";
import ListingCard from "./listing-card";

export default function MarketplaceCardGrid({
  items,
  mode,
  shortlistIds,
  loading = false,
  onToggleShortlist,
  onReset,
}: {
  items: PublicMarketplaceRecord[];
  mode: MarketplaceMode;
  shortlistIds: string[];
  loading?: boolean;
  onToggleShortlist: (item: PublicMarketplaceRecord) => void;
  onReset: () => void;
}) {
  if (loading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading Marketplace results">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="marketplace-skeleton min-h-80 animate-pulse rounded-2xl p-6">
            <div className="marketplace-skeleton-line h-5 w-1/2 rounded" />
            <div className="marketplace-skeleton-line mt-6 h-6 w-4/5 rounded" />
            <div className="marketplace-skeleton-line mt-3 h-16 rounded" />
            <div className="marketplace-skeleton-line mt-6 h-12 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <section className="marketplace-empty-state rounded-2xl px-6 py-12 text-center">
        <h2 className="text-lg font-semibold">{mode === "factory" ? "No verified factories match" : "No matching Marketplace records"}</h2>
        <p className="marketplace-muted mt-2 text-sm">Try another search or clear the current filters.</p>
        <Button type="button" variant="secondary" className="marketplace-button marketplace-button--secondary mt-5" onClick={onReset}>Reset all filters</Button>
      </section>
    );
  }

  return (
    <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <ListingCard
          key={`${item.targetType}-${item.id}`}
          item={item}
          shortlisted={shortlistIds.includes(item.id)}
          onToggleShortlist={() => onToggleShortlist(item)}
        />
      ))}
    </div>
  );
}
