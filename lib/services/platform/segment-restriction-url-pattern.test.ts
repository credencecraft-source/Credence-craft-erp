import { describe, expect, it } from "vitest";

import { buildSegmentRestrictionUrlPattern } from "./segment-restriction-url-pattern";

describe("buildSegmentRestrictionUrlPattern", () => {
  it("builds patterns from structured restriction values using the workspace root", () => {
    expect(buildSegmentRestrictionUrlPattern({
      masterModule: " Order Management ",
      mainModule: "Merchandising",
      subModule: "Order Summary",
      actionLevel: "View",
    })).toBe("/workspace/*/organizations/*/order-management/merchandising/order-summary/view");
  });

  it("preserves the empty action segment when no action level is set", () => {
    expect(buildSegmentRestrictionUrlPattern({
      masterModule: "Inventory Management",
      mainModule: "Stock",
      subModule: "Finished Goods",
      actionLevel: null,
    })).toBe("/workspace/*/organizations/*/inventory-management/stock/finished-goods/");
  });
});
