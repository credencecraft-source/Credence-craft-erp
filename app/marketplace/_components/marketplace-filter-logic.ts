import type { PublicMarketplaceRecord } from "./marketplace-types";

export const MARKETPLACE_MOQ_FILTERS = [
  { value: "", label: "Any MOQ" },
  { value: "up-to-100", label: "Up to 100" },
  { value: "101-to-500", label: "101-500" },
  { value: "501-to-1000", label: "501-1,000" },
  { value: "over-1000", label: "Over 1,000" },
] as const;

export type MarketplaceRecordFilters = {
  productCategory: string;
  moq: string;
  deliveryMonth: string;
};

function matchesMoqRange(value: string | null, range: string) {
  if (!value) return false;
  const quantity = Number(value);
  if (!Number.isFinite(quantity) || quantity <= 0) return false;

  switch (range) {
    case "up-to-100":
      return quantity <= 100;
    case "101-to-500":
      return quantity > 100 && quantity <= 500;
    case "501-to-1000":
      return quantity > 500 && quantity <= 1000;
    case "over-1000":
      return quantity > 1000;
    default:
      return true;
  }
}

export function marketplaceRecordMatchesFilters(
  record: PublicMarketplaceRecord,
  filters: MarketplaceRecordFilters,
) {
  const listings = record.factoryListings ?? [];
  if (
    filters.productCategory
    && !record.factoryProductCategories?.includes(filters.productCategory)
  ) {
    return false;
  }

  if (filters.moq) {
    const quantities = [
      record.minimumOrderQuantity,
      ...listings.map((listing) => listing.minimumOrderQuantity),
    ];
    if (!quantities.some((quantity) => matchesMoqRange(quantity, filters.moq))) {
      return false;
    }
  }

  if (filters.deliveryMonth) {
    const months = [
      record.capacityMonth,
      record.targetDate?.slice(0, 7) ?? null,
      ...listings.map((listing) => listing.capacityMonth),
    ];
    if (!months.includes(filters.deliveryMonth)) return false;
  }

  return true;
}
