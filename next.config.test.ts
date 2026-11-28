import { describe, expect, it } from "vitest";

import nextConfig from "./next.config";

describe("workspace route compatibility", () => {
  it("keeps existing ERP and shared-settings URLs mapped to their grouped routes", async () => {
    const rewrites = await nextConfig.rewrites?.();

    if (!rewrites || Array.isArray(rewrites) || !("beforeFiles" in rewrites)) {
      throw new Error("Expected workspace compatibility rewrites before filesystem routing.");
    }

    expect(rewrites.beforeFiles).toEqual(expect.arrayContaining([
      {
        source: "/workspace/:workspaceId/organizations/:path*",
        destination: "/workspace/:workspaceId/erp/organizations/:path*",
      },
      {
        source: "/workspace/:workspaceId/configuration/:path*",
        destination: "/workspace/:workspaceId/settings/:path*",
      },
      {
        source: "/workspace/:workspaceId/notifications/:path*",
        destination: "/workspace/:workspaceId/settings/notifications/:path*",
      },
      {
        source: "/workspace/:workspaceId/support-access/:path*",
        destination: "/workspace/:workspaceId/settings/support-access/:path*",
      },
    ]));
  });
});
