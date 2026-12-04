import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../_actions/marketplace-actions", () => ({
  setMarketplaceServiceModuleEnabledAction: vi.fn(),
}));

import MarketplaceServiceModuleActivator from "./marketplace-service-module-activator";

describe("MarketplaceServiceModuleActivator", () => {
  it("shows persisted module states and submits each module against the selected account", () => {
    const markup = renderToStaticMarkup(
      <MarketplaceServiceModuleActivator
        workspaceId="workspace_1"
        marketplaceAccountId="mpa_1"
        enabledModuleKeys={["BULK_ORDERS", "CAD_PATTERN"]}
      />,
    );

    expect(markup).toContain("Marketplace master modules");
    expect(markup).toContain("I Need Orders");
    expect(markup).toContain("Bulk Orders");
    expect(markup).toContain("Sample Orders");
    expect(markup).toContain("I Need a Factory");
    expect(markup).toContain("Bulk Factory");
    expect(markup).toContain("Sample Factory");
    expect(markup).toContain("CAD &amp; Pattern");
    expect(markup).not.toContain("preview-only");
    expect((markup.match(/aria-pressed="true"/g) ?? []).length).toBe(2);
    expect((markup.match(/aria-pressed="false"/g) ?? []).length).toBe(3);
    expect(markup).toContain('name="marketplaceAccountId" value="mpa_1"');
    expect(markup).toContain('name="moduleKey" value="BULK_ORDERS"');
  });

  it("disables activation when no managed Marketplace account is available", () => {
    const markup = renderToStaticMarkup(
      <MarketplaceServiceModuleActivator
        workspaceId="workspace_1"
        marketplaceAccountId={null}
        enabledModuleKeys={[]}
      />,
    );

    expect(markup).toContain("No active Marketplace account is available to manage.");
    expect((markup.match(/disabled=""/g) ?? []).length).toBe(5);
  });
});
