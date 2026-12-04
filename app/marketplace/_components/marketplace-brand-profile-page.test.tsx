import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarketplaceBrandProfileHeaderAction } from "./marketplace-brand-profile-page";

describe("MarketplaceBrandProfileHeaderAction", () => {
  it("links signed-in users to their Marketplace dashboard", () => {
    const markup = renderToStaticMarkup(
      <MarketplaceBrandProfileHeaderAction
        dashboardHref="/workspace/workspace-123/marketplace?tab=dashboard&mode=factory"
      />,
    );

    expect(markup).toContain("Dashboard");
    expect(markup).toContain('href="/workspace/workspace-123/marketplace?tab=dashboard&amp;mode=factory"');
    expect(markup).not.toContain("Sign in");
  });

  it("keeps the sign-in link for signed-out visitors", () => {
    const markup = renderToStaticMarkup(
      <MarketplaceBrandProfileHeaderAction dashboardHref={null} />,
    );

    expect(markup).toContain("Sign in");
    expect(markup).toContain('href="/login?redirect=%2Fmarketplace"');
    expect(markup).not.toContain("Dashboard");
  });
});
