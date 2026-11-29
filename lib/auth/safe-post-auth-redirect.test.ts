import { describe, expect, it } from "vitest";

import { safePostAuthRedirect } from "./safe-post-auth-redirect";

describe("safePostAuthRedirect", () => {
  it("accepts same-origin paths and query strings", () => {
    expect(safePostAuthRedirect("/marketplace?resumeInquiry=1", "/workspace"))
      .toBe("/marketplace?resumeInquiry=1");
  });

  it.each([
    null,
    "",
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "javascript:alert(1)",
  ])("falls back for unsafe redirect %s", (redirect) => {
    expect(safePostAuthRedirect(redirect, "/workspace")).toBe("/workspace");
  });
});
