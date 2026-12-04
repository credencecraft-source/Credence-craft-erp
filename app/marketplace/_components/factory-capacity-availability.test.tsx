import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/ui/Modal", () => ({
  default: ({ open, children }: { open: boolean; children: ReactNode }) => open ? <div>{children}</div> : null,
}));

import FactoryCapacityAvailability from "./factory-capacity-availability";

describe("FactoryCapacityAvailability", () => {
  it("shows a horizontal booked ratio when total and booked capacity are listed", () => {
    const markup = renderToStaticMarkup(
      <FactoryCapacityAvailability
        capacity={[{
          month: "2026-12",
          totalCapacity: "1000",
          bookedCapacity: "250",
          availableCapacity: "750",
          unit: "PCS",
          source: "LEDGER",
        }]}
        targetId="listing_1"
        authenticated={false}
        accounts={[]}
        setupHref="/login"
        returnHref="/marketplace"
        resumeInquiry={false}
        resumeCapacityMonth={null}
      />,
    );

    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain('aria-valuenow="25"');
    expect(markup).toContain('style="width:25%"');
    expect(markup).toContain('style="width:75%"');
    expect(markup).toContain("25% booked · 75% available");
    expect(markup).toContain("marketplace-capacity-segment--booked");
    expect(markup).toContain("marketplace-capacity-segment--available");
    expect(markup).toContain("marketplace-capacity-booked-label");
    expect(markup).toContain("Booked vs available capacity");
    expect(markup).toContain("flex justify-end");
  });

  it("does not invent a booked ratio when only published availability is known", () => {
    const markup = renderToStaticMarkup(
      <FactoryCapacityAvailability
        capacity={[{
          month: "2026-12",
          totalCapacity: null,
          bookedCapacity: null,
          availableCapacity: "500",
          unit: "PCS",
          source: "PUBLISHED_LISTING",
        }]}
        targetId="listing_1"
        authenticated={false}
        accounts={[]}
        setupHref="/login"
        returnHref="/marketplace"
        resumeInquiry={false}
        resumeCapacityMonth={null}
      />,
    );

    expect(markup).not.toContain('role="progressbar"');
    expect(markup).toContain('role="img"');
    expect(markup).toContain("marketplace-capacity-track--unknown");
    expect(markup).toContain("Breakdown not listed");
    expect(markup).toContain("marketplace-capacity-booked-label");
    expect(markup).toContain("Available: 500 PCS");
    expect(markup).toContain("Booked capacity is not listed for this month.");
  });
});
