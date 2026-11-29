import { describe, expect, it } from "vitest";

import { uniqueFactoryDirectoryListings } from "./marketplace-factory-directory";

describe("uniqueFactoryDirectoryListings", () => {
  it("shows each factory once and keeps its first matching listing", () => {
    const listings = [
      { id: "listing-1", marketplaceAccountId: "factory-1" },
      { id: "listing-2", marketplaceAccountId: "factory-1" },
      { id: "listing-3", marketplaceAccountId: "factory-2" },
    ];

    expect(uniqueFactoryDirectoryListings(listings)).toEqual([
      listings[0],
      listings[2],
    ]);
  });
});
