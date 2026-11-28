import { describe, expect, it } from "vitest";

import { formatMarketplaceCategory, formatMarketplaceLocation } from "./marketplace-types";

describe("Marketplace public labels", () => {
  it("title-cases category labels", () => {
    expect(formatMarketplaceCategory("FACTORY_CAPACITY")).toBe("Factory Capacity");
  });

  it("title-cases and deduplicates location values", () => {
    expect(formatMarketplaceLocation("BENGALARU", "INDIA", "INDIA")).toBe("Bengaluru, India");
    expect(formatMarketplaceLocation("BANGLAORE", "BANGALORE", "IN")).toBe("Bengaluru, IN");
  });
});
