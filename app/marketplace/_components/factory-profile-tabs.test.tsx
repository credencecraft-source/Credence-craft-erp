import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import FactoryProfileTabs from "./factory-profile-tabs";

describe("FactoryProfileTabs", () => {
  it("renders the shared profile sections with factory details selected initially", () => {
    const markup = renderToStaticMarkup(
      <FactoryProfileTabs
        factoryDetails={<p>Factory overview</p>}
        addressGst={<p>Public location</p>}
        products={<p>Product catalog</p>}
        certifications={<p>Certification list</p>}
        manpower={<p>Manpower summary</p>}
        capacity={<p>Monthly capacity</p>}
        specializedIn={<p>Specializations</p>}
        capabilities={<p>Published capabilities</p>}
      />,
    );

    expect(markup).toContain('aria-label="Factory profile sections"');
    expect(markup).toContain('aria-selected="true"');
    expect(markup).toContain("Factory Details");
    expect(markup).toContain("Address &amp; GST");
    expect(markup).toContain("Products");
    expect(markup).toContain("Certifications");
    expect(markup).toContain("Manpower");
    expect(markup).toContain("Capacity");
    expect(markup).toContain("Specialized In");
    expect(markup).toContain("Capabilities");
    expect(markup).toContain("Factory overview");
    expect(markup).not.toContain("Monthly capacity");
  });
});
