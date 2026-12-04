import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import AdvancedMarketplaceWorkspace from "./advanced-marketplace-workspace";

vi.mock("next/navigation", () => ({
  usePathname: () => "/workspace/test/marketplace",
  useRouter: () => ({ push: () => undefined }),
  useSearchParams: () => new URLSearchParams("mode=order&tab=discover"),
}));

describe("AdvancedMarketplaceWorkspace requirement errors", () => {
  it("reports unavailable requirements even when brand listings are available", () => {
    const markup = renderToStaticMarkup(
      <AdvancedMarketplaceWorkspace
        workspaceId="workspace_1"
        initialMode="order"
        initialTab="discover"
        availableServiceModules={[{
          key: "BULK_ORDERS",
          name: "Bulk Orders",
          description: "Manage bulk order discovery and factory order tools.",
          group: "I Need Orders",
          mode: "order",
        }]}
        selectedServiceModuleKey="BULK_ORDERS"
        selectedMarketplaceAccountId=""
        factoryListings={[]}
        brandListings={[{
          id: "listing_1",
          marketplaceAccountId: "account_1",
          providerType: "BRAND",
          category: "FINISHED_GOODS",
          title: "POLO T-SHIRT",
          description: "Cotton polo shirts.",
          specifications: null,
          brandName: "NORTH STAR",
          minimumOrderQuantity: "1000",
          unit: "PCS",
          capacityMonth: null,
          capacityQuantity: null,
          price: null,
          currency: "INR",
          locationCity: "BENGALURU",
          locationState: "KARNATAKA",
          locationCountry: "INDIA",
          status: "PUBLISHED",
          createdAt: "2026-11-29T10:00:00.000Z",
          displayName: "NORTH STAR BRAND",
        }]}
        brandRequirements={[]}
        ownedListings={[]}
        factoryCatalogItems={[]}
        confirmations={[]}
        inquiries={[]}
        purchaseOrders={[]}
        marketplaceAccounts={[]}
        organizationId="organization_1"
        marketplaceAccountProfile={null}
        factoryCapacityEntries={[]}
        errors={[{ section: "Brand requirements", message: "Unavailable" }]}
      />,
    );

    expect(markup).toContain("Brand requirements could not be loaded. Refresh to try again.");
    expect(markup).toContain("Brand listings");
    expect(markup).not.toContain("No open brand requirements match the current filters.");
  });
});
