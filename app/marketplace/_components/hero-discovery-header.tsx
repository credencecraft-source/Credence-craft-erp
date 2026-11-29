"use client";

import { Search, SlidersHorizontal } from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import MarketplaceDropdown from "./marketplace-dropdown";

export default function HeroDiscoveryHeader({
  mode,
  resultCount,
  search,
  location,
  certification,
  sort,
  locations,
  onSearchChange,
  onLocationChange,
  onCertificationChange,
  onSortChange,
  onReset,
}: {
  mode: "factory" | "order" | "brands";
  resultCount: number;
  search: string;
  location: string;
  certification: string;
  sort: string;
  locations: string[];
  onSearchChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onCertificationChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onReset: () => void;
}) {
  const heading = mode === "factory"
    ? "Source verified apparel factories"
    : mode === "order"
      ? "Browse live brand orders"
      : "Meet verified apparel brands";
  const description = mode === "factory"
    ? "Compare production capabilities, listed capacity, and apparel expertise."
    : mode === "order"
      ? "Explore open sourcing orders and finished-goods requirements."
      : "Discover brands and jump directly to their active sourcing demand.";

  return (
    <section className="space-y-6">
      <div className="max-w-3xl space-y-3">
        <p className="marketplace-eyebrow">Credence Craft Marketplace</p>
        <h1 className="marketplace-display-heading">{heading}</h1>
        <p className="marketplace-hero-description">{description}</p>
      </div>

      <div className="marketplace-filter-panel">
        <div className="grid gap-4 lg:grid-cols-[minmax(16rem,2fr)_minmax(12rem,1fr)_minmax(12rem,1fr)]">
          <div className="relative">
            <Search className="marketplace-search-icon pointer-events-none absolute left-3 top-3 h-4 w-4" aria-hidden="true" />
            <Input
              aria-label="Search marketplace"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search factory, brand, style, city, certification..."
              className="marketplace-input pl-10"
            />
          </div>
          <MarketplaceDropdown
            label="Filter by location"
            value={location}
            onChange={onLocationChange}
            options={[
              { value: "", label: "All locations" },
              ...locations.map((item) => ({ value: item, label: item })),
            ]}
          />
          <MarketplaceDropdown
            label="Filter by certification"
            value={certification}
            onChange={onCertificationChange}
            options={[
              { value: "", label: "All certifications" },
              ...["GOTS", "OEKO-TEX", "SEDEX", "WRAP", "ISO"].map((item) => ({ value: item, label: item })),
            ]}
          />
        </div>

        <div className="marketplace-filter-footer">
          <span className="marketplace-result-count">{resultCount} results</span>
          <div className="marketplace-filter-actions">
            <MarketplaceDropdown
              label="Sort results"
              value={sort}
              onChange={onSortChange}
              className="marketplace-sort-dropdown"
              options={[
                { value: "recommended", label: "Recommended" },
                { value: "capacity", label: "Highest available capacity" },
                { value: "moq", label: "Lowest MOQ" },
                { value: "newest", label: "Newest" },
              ]}
            />
            <Button type="button" variant="ghost" size="sm" className="marketplace-button marketplace-button--quiet" onClick={onReset}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Reset filters
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
