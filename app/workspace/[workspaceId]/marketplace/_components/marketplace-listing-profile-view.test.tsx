import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import MarketplaceListingProfileView, {
  MarketplaceListingCapacityCards,
} from "./marketplace-listing-profile-view";

describe("MarketplaceListingProfileView", () => {
  it("shows a read-only factory profile with the same profile section tabs", () => {
    const markup = renderToStaticMarkup(
      <MarketplaceListingProfileView
        profile={{
          displayName: "TEST FACTORY",
          email: "factory@example.test",
          mobileNumber: "1234567890",
          gstNumber: "GST-123",
          addressLine1: "10 INDUSTRIAL ROAD",
          addressLine2: null,
          city: "SURAT",
          state: "GUJARAT",
          country: "INDIA",
          postalCode: "395001",
          companyProfile: "GARMENT MANUFACTURING",
          certificationsText: "ISO 9001",
          specializedInText: "KNITWEAR",
          totalManpower: 120,
          skilledManpower: 80,
          productionLines: 5,
        }}
        catalogItems={[{
          id: "catalog-1",
          category: "TOPS",
          subcategory: "T-SHIRTS",
          gender: "UNISEX",
          styleName: "BASIC TEE",
        }]}
        capacityEntries={[{
          id: "capacity-1",
          month: "2026-11",
          totalCapacity: "750",
          bookedCapacity: "250",
          quantity: "500",
          unit: "PIECES",
          notes: null,
        }]}
      />,
    );

    expect(markup).toContain('aria-label="Factory profile sections"');
    expect(markup).toContain('aria-selected="true"');
    expect(markup).toContain("Factory Details");
    expect(markup).toContain("Address &amp; GST");
    expect(markup).toContain("Products");
    expect(markup).toContain("Certifications");
    expect(markup).toContain("Manpower");
    expect(markup).toContain("Capacity");
    expect(markup).toContain("Specialized In");
    expect(markup).toContain("TEST FACTORY");
    expect(markup).not.toContain(">Edit<");
    expect(markup).not.toContain("Save changes");
  });

  it("renders monthly capacity as read-only cards with total, booked, and available values", () => {
    const markup = renderToStaticMarkup(
      <MarketplaceListingCapacityCards
        entries={[
          {
            id: "capacity-1",
            month: "2026-02",
            totalCapacity: "750",
            bookedCapacity: "250",
            quantity: "500",
            unit: "PIECES",
            notes: "CUTTING LINE A",
          },
          {
            id: "capacity-2",
            month: "2026-03",
            totalCapacity: "1000",
            bookedCapacity: "400",
            quantity: "600",
            unit: "PIECES",
            notes: null,
          },
        ]}
      />,
    );

    expect(markup).not.toContain("<table");
    expect(markup).toContain("Monthly capacity cards");
    expect(markup).toContain("February 2026");
    expect(markup).toContain("March 2026");
    expect(markup).toContain("Total capacity");
    expect(markup).toContain("750 PIECES");
    expect(markup).toContain("Already booked");
    expect(markup).toContain("250 PIECES");
    expect(markup).toContain("Available balance");
    expect(markup).toContain("500 PIECES");
    expect(markup).toContain("CUTTING LINE A");
    expect(markup).toContain("Not provided");
    expect(markup).not.toContain("Save capacity");
  });
});
