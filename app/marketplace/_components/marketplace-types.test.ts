import { describe, expect, it } from "vitest";

import {
  createMarketplaceFactorySlug,
  formatMarketplaceCategory,
  formatMarketplaceLocation,
  getMarketplaceFactoryIdFromSlug,
} from "./marketplace-types";

describe("Marketplace public labels", () => {
  it("title-cases category labels", () => {
    expect(formatMarketplaceCategory("FACTORY_CAPACITY")).toBe("Factory Capacity");
  });

  it("title-cases and deduplicates location values", () => {
    expect(formatMarketplaceLocation("BENGALARU", "INDIA", "INDIA")).toBe("Bengaluru, India");
    expect(formatMarketplaceLocation("BANGLAORE", "BANGALORE", "IN")).toBe("Bengaluru, IN");
  });

  it("creates readable factory profile slugs that retain the stable factory ID", () => {
    const slug = createMarketplaceFactorySlug("Zoho Corporation Private Limited", "factory_123");
    expect(slug).toBe("zoho-corporation-private-limited--factory_123");
    expect(getMarketplaceFactoryIdFromSlug(slug)).toBe("factory_123");
    expect(getMarketplaceFactoryIdFromSlug("invalid-slug")).toBeNull();
  });
});
