import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

function runAppsScript(rows: string[][]) {
  const source = readFileSync(
    resolve(process.cwd(), "scripts", "platform-leads-google-sheets-sync.gs"),
    "utf8",
  );
  const context: Record<string, unknown> = {
    SpreadsheetApp: {
      openById: () => ({
        getSheets: () => [{
          getDataRange: () => ({ getDisplayValues: () => rows }),
        }],
      }),
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (content: string) => ({
        content,
        setMimeType() {
          return this;
        },
      }),
    },
  };
  runInNewContext(source, context);
  const doGet = context.doGet;
  if (typeof doGet !== "function") throw new Error("Apps Script doGet function was not loaded.");
  const response: unknown = doGet();
  if (
    typeof response !== "object"
    || response === null
    || !("content" in response)
    || typeof response.content !== "string"
  ) {
    throw new Error("Apps Script returned an invalid response.");
  }
  return JSON.parse(response.content);
}

describe("Google Sheets Apps Script lead mapping", () => {
  it("collects non-empty unrecognized columns into comma-separated Other data", () => {
    const response = runAppsScript([
      ["Name", "Mobile Number", "Company Name", "Budget Range", "Brand Type", "Empty Extra"],
      ["Taylor Reed", "919876543210", "Acme Apparel", "less than 10000", "Own Brand", ""],
    ]);

    expect(response.ok).toBe(true);
    expect(response.leads[0]).toMatchObject({
      name: "Taylor Reed",
      mobile: "919876543210",
      companyName: "Acme Apparel",
      other: "less than 10000, Own Brand",
    });
  });

  it("returns an actionable error when required headers are missing", () => {
    const response = runAppsScript([
      ["2026-12-02", "less than 10000", "Own Brand"],
      ["2026-12-03", "above 70000", "Factory"],
    ]);

    expect(response).toMatchObject({
      ok: false,
      code: "MISSING_REQUIRED_HEADERS",
    });
  });
});
