import { describe, expect, it } from "vitest";

import type { PublicMarketplaceRecord } from "./marketplace-types";
import { marketplaceRecordMatchesFilters } from "./marketplace-filter-logic";

function record(overrides: Partial<PublicMarketplaceRecord> = {}): PublicMarketplaceRecord {
  return {
    id: "factory-listing",
    targetType: "LISTING",
    providerType: "FACTORY",
    category: "FACTORY_CAPACITY",
    title: "Factory",
    description: "Factory profile",
    brandName: null,
    specifications: null,
    minimumOrderQuantity: null,
    unit: "PCS",
    capacityMonth: null,
    capacityQuantity: null,
    price: null,
    currency: "INR",
    city: "BENGALURU",
    state: "KA",
    country: "INDIA",
    createdAt: "2026-11-29T00:00:00.000Z",
    account: {
      displayName: "Example Factory",
      companyProfile: null,
      certifications: null,
      specializations: null,
      isVerified: true,
    },
    ...overrides,
  };
}

describe("Marketplace record filters", () => {
  it("filters factories by their product catalog category, MOQ, and delivery month", () => {
    const factory = record({
      category: "FACTORY_CAPACITY",
      factoryProductCategories: ["WE"],
      factoryListings: [{
        id: "listing-1",
        title: "Jackets",
        description: "",
        category: "FACTORY_CAPACITY",
        specifications: null,
        minimumOrderQuantity: "250",
        unit: "PCS",
        capacityMonth: "2027-02",
        capacityQuantity: "5000",
      }],
    });

    expect(marketplaceRecordMatchesFilters(factory, {
      productCategory: "WE",
      moq: "101-to-500",
      deliveryMonth: "2027-02",
    })).toBe(true);
    expect(marketplaceRecordMatchesFilters(factory, {
      productCategory: "FACTORY_CAPACITY",
      moq: "",
      deliveryMonth: "",
    })).toBe(false);
  });

  it("matches requirement delivery month and rejects missing MOQ values", () => {
    expect(marketplaceRecordMatchesFilters(record({
      providerType: "BRAND",
      targetDate: "2027-02-15",
    }), {
      productCategory: "",
      moq: "up-to-100",
      deliveryMonth: "2027-02",
    })).toBe(false);
  });
});
