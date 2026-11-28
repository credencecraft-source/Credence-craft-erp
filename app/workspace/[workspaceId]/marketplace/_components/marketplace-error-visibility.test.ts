import { describe, expect, it } from "vitest";

import { marketplaceErrorIsRelevant } from "./marketplace-error-visibility";

describe("Marketplace error visibility", () => {
  it("does not show Organization lookup failures as Marketplace alerts", () => {
    for (const section of [
      "Marketplace organizations",
      "Marketplace organization",
      "Marketplace organization profile",
    ]) {
      expect(marketplaceErrorIsRelevant(
        { section, message: "Marketplace data could not be loaded." },
        "order",
        "profile",
      )).toBe(false);
    }
  });

  it("keeps actionable errors visible only for the active Marketplace view", () => {
    expect(marketplaceErrorIsRelevant(
      { section: "Customer purchase orders", message: "Unavailable." },
      "order",
      "po",
    )).toBe(true);
    expect(marketplaceErrorIsRelevant(
      { section: "Customer purchase orders", message: "Unavailable." },
      "order",
      "profile",
    )).toBe(false);
  });
});
