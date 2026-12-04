import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PublicNavbar from "./public-navbar";
import BrandsSpotlightStrip from "./brands-spotlight-strip";

describe("public Marketplace navigation and Orders cards", () => {
  it("only exposes Factories and Orders as top-level categories", () => {
    const markup = renderToStaticMarkup(createElement(PublicNavbar, {
      mode: "order",
      counts: { factory: 2, order: 1 },
      shortlistCount: 0,
      authenticated: false,
      search: "",
      onSearchChange: () => undefined,
      onModeChange: () => undefined,
      onOpenShortlist: () => undefined,
    }));

    expect(markup).toContain("Factories");
    expect(markup).toContain("Orders");
    expect(markup).not.toContain(">Brands<");
    expect(markup).toContain('aria-label="Open marketplace search"');
    expect(markup).not.toContain("Search factories and brands...");
  });

  it("renders a branded profile card linked to its public detail page", () => {
    const markup = renderToStaticMarkup(createElement(BrandsSpotlightStrip, {
      brands: [{
        id: "order-1",
        displayName: "Example Apparel",
        specializations: "Knitwear",
        orderCount: 3,
        orderIds: ["order-1", "order-2", "order-3"],
        city: "Tirupur",
        state: "TN",
        country: "IN",
        companyProfile: "Apparel brand",
        certifications: "GOTS",
      }],
    }));

    expect(markup).toContain("Example Apparel");
    expect(markup).toContain('href="/marketplace/brands/order-1"');
    expect(markup).toContain("Verified brand");
    expect(markup).toContain("Tirupur, TN");
    expect(markup).not.toContain("Knitwear");
    expect(markup).not.toContain("3 open order");
  });
});
