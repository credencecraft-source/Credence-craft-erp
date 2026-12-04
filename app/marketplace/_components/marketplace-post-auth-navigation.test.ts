import { describe, expect, it } from "vitest";

import { getMarketplacePostAuthDestination } from "./marketplace-post-auth-navigation";

describe("Marketplace post-auth navigation", () => {
  it.each([
    "/workspace/workspace-123/home",
    "/workspace/workspace-123/erp/organizations/create",
  ])("opens the factory dashboard for %s", (redirectTo) => {
    expect(getMarketplacePostAuthDestination(redirectTo)).toBe(
      "/workspace/workspace-123/marketplace?tab=dashboard&mode=factory",
    );
  });

  it("does not accept an external or unexpected redirect", () => {
    expect(
      getMarketplacePostAuthDestination("https://example.com/"),
    ).toBe("/workspace");
    expect(
      getMarketplacePostAuthDestination("/workspace/workspace-123/unexpected"),
    ).toBe("/workspace");
  });
});
