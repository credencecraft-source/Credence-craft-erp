import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  MarketplaceRequirementCard,
  type MarketplaceRequirementView,
} from "./advanced-marketplace-workspace";

const requirement: MarketplaceRequirementView = {
  id: "requirement_1",
  category: "FINISHED_GOODS",
  title: "POLO T-SHIRT",
  description: "Cotton polo shirts required for the next retail season.",
  requiredQuantity: "1000",
  unit: "PCS",
  targetDate: "2027-01-15",
  locationCity: "BENGALURU",
  locationState: "KARNATAKA",
  locationCountry: "INDIA",
  createdAt: "2026-11-29T10:00:00.000Z",
  displayName: "NORTH STAR BRAND",
};

describe("MarketplaceRequirementCard", () => {
  it("shows product, category, required quantity, delivery date, and brand", () => {
    const markup = renderToStaticMarkup(<MarketplaceRequirementCard requirement={requirement} />);

    expect(markup).toContain("FINISHED GOODS");
    expect(markup).toContain("POLO T-SHIRT");
    expect(markup).toContain("NORTH STAR BRAND");
    expect(markup).toContain("Order qty required");
    expect(markup).toContain("1,000 PCS");
    expect(markup).toContain("Delivery date");
    expect(markup).toContain("2027");
  });

  it("labels missing quantity and delivery date instead of leaving blank values", () => {
    const markup = renderToStaticMarkup(
      <MarketplaceRequirementCard
        requirement={{ ...requirement, requiredQuantity: null, unit: null, targetDate: null }}
      />,
    );

    expect(markup).toContain("Not specified");
  });
});
