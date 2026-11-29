import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import WorkspaceModuleSelector from "./workspace-module-selector";

describe("WorkspaceModuleSelector", () => {
  it("links ERP to the organization directory and opens Marketplace", () => {
    const markup = renderToStaticMarkup(
      <WorkspaceModuleSelector workspaceId="test-workspace" />,
    );

    expect(markup).toContain('href="/workspace/test-workspace/erp"');
    expect(markup).toContain("ERP");
    expect(markup.match(/<a\b[^>]*>/)?.[0]).toContain("lg:col-span-2");
    expect(markup).toContain('href="/workspace/test-workspace/marketplace"');
    expect(markup).toContain("Open Marketplace");
  });
});
