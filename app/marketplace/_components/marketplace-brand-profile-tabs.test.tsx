import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import MarketplaceBrandProfileTabs from "./marketplace-brand-profile-tabs";

describe("MarketplaceBrandProfileTabs", () => {
  it("renders brand profile content only in its selected panel", () => {
    const markup = renderToStaticMarkup(
      <MarketplaceBrandProfileTabs
        brandProfile={<p>Brand profile details</p>}
        orders={<p>Open orders</p>}
        productCategories={<p>Product category details</p>}
        paymentTerms={<p>Payment terms details</p>}
      />,
    );

    expect(markup).toContain('aria-label="Brand profile sections"');
    expect(markup).toContain('aria-selected="true"');
    expect(markup).toContain("Brand profile details");
    expect(markup).not.toContain("Open orders");
    expect(markup).not.toContain("Product category details");
    expect(markup).not.toContain("Payment terms details");
  });
});
