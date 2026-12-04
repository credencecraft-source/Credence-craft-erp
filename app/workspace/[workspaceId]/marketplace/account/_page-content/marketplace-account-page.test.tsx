import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireSessionUser: vi.fn(),
  listMarketplaceWriteAccounts: vi.fn(),
  listMarketplaceServiceModules: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
  redirect: (destination: string) => {
    throw new Error(`REDIRECT:${destination}`);
  },
}));

vi.mock("@/lib/auth/session-manager", () => ({
  requireSessionUser: mocks.requireSessionUser,
}));
vi.mock("@/lib/services/marketplace/marketplace-service", () => ({
  listMarketplaceWriteAccounts: mocks.listMarketplaceWriteAccounts,
  listMarketplaceServiceModules: mocks.listMarketplaceServiceModules,
}));

import MarketplaceAccountPage from "./marketplace-account-page";

const user = {
  id: "user_1",
  workspace_id: "workspace_1",
  profile_name: "BUYER",
  full_name: "NORTH STAR BUYER",
  email: "buyer@example.test",
  email_verified: true,
  mobile_number: null,
  mobile_verified_at: null,
  created_at: new Date("2026-01-01T00:00:00.000Z"),
  updated_at: new Date("2026-01-01T00:00:00.000Z"),
  last_login_at: null,
};

describe("MarketplaceAccountPage", () => {
  beforeEach(() => {
    mocks.requireSessionUser.mockReset();
    mocks.listMarketplaceWriteAccounts.mockReset();
    mocks.listMarketplaceServiceModules.mockReset();
    mocks.listMarketplaceWriteAccounts.mockResolvedValue([
      { marketplaceAccountId: "mpa_1", displayName: "PRIVATE ACCOUNT NAME" },
    ]);
    mocks.listMarketplaceServiceModules.mockResolvedValue([
      { key: "BULK_ORDERS", isEnabled: true },
      { key: "SAMPLE_ORDERS", isEnabled: false },
      { key: "BULK_FACTORY", isEnabled: false },
      { key: "SAMPLE_FACTORY", isEnabled: false },
      { key: "CAD_PATTERN", isEnabled: false },
    ]);
  });

  it("renders only the signed-in account and preserves Marketplace navigation context", async () => {
    mocks.requireSessionUser.mockResolvedValue(user);

    const element = await MarketplaceAccountPage({
      params: Promise.resolve({ workspaceId: "workspace_1" }),
      searchParams: Promise.resolve({
        mode: "order",
        tab: "my-listings",
        marketplaceAccountId: "mpa_1",
      }),
    });
    const markup = renderToStaticMarkup(element);

    expect(markup).toContain("NORTH STAR BUYER");
    expect(markup).toContain("buyer@example.test");
    expect(markup).not.toContain("Marketplace accounts you can manage");
    expect(markup).not.toContain("NORTH STAR BRAND");
    expect(markup).not.toContain("PRIVATE ACCOUNT NAME");
    expect(markup).toContain("Bulk Orders");
    expect(markup).toContain("ACTIVE");
    expect(markup).toContain("mode=order&amp;tab=my-listings&amp;marketplaceAccountId=mpa_1");
  });

  it("rejects a workspace route that does not match the authenticated user", async () => {
    mocks.requireSessionUser.mockResolvedValue(user);

    await expect(MarketplaceAccountPage({
      params: Promise.resolve({ workspaceId: "workspace_2" }),
    })).rejects.toThrow("NOT_FOUND");
  });

  it("redirects users without a workspace before loading Marketplace accounts", async () => {
    mocks.requireSessionUser.mockResolvedValue({ ...user, workspace_id: "" });

    await expect(MarketplaceAccountPage({
      params: Promise.resolve({ workspaceId: "workspace_1" }),
    })).rejects.toThrow("REDIRECT:/");
  });
});
