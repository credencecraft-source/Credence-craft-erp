import { describe, expect, it } from "vitest";

import { filterLeadRecordsBySearch } from "./platform-lead-search";

describe("filterLeadRecordsBySearch", () => {
  const leads = [
    {
      name: "Taylor Reed",
      email: "taylor@example.com",
      nature_of_business: "Denim manufacturing",
      assignedSalesManager: { full_name: "Morgan Lee" },
    },
    {
      name: "Jordan Smith",
      email: "jordan@example.com",
      nature_of_business: "Retail",
      assignedSalesManager: null,
    },
  ];

  it("searches case-insensitively across hidden and nested lead fields", () => {
    expect(filterLeadRecordsBySearch(leads, "DENIM")).toEqual([leads[0]]);
    expect(filterLeadRecordsBySearch(leads, "morgan lee")).toEqual([leads[0]]);
    expect(filterLeadRecordsBySearch(leads, "JORDAN@EXAMPLE.COM")).toEqual([leads[1]]);
  });

  it("returns all leads for a blank query and no leads for an unmatched query", () => {
    expect(filterLeadRecordsBySearch(leads, "  ")).toBe(leads);
    expect(filterLeadRecordsBySearch(leads, "not found")).toEqual([]);
  });
});
