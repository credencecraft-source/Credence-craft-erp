"use client";

import { useRouter } from "next/navigation";

import Tabs from "@/components/ui/Tabs";

export type MarketplaceTab =
  | "discover"
  | "my-listings"
  | "acceptances"
  | "purchase-orders";

export default function MarketplaceTabs({
  workspaceId,
  selected,
  marketplaceAccountId,
  mode,
}: {
  workspaceId: string;
  selected: MarketplaceTab;
  marketplaceAccountId?: string;
  mode?: "factory" | "order";
}) {
  const router = useRouter();
  const tabs = [
    {
      value: "discover",
      label: mode === "order" ? "Brands" : "Factories",
      panelId: "marketplace-panel",
    },
    { value: "my-listings", label: "My Styles", panelId: "marketplace-panel" },
    {
      value: "acceptances",
      label: mode === "order" ? "Quoted to Factory" : "Quoted by Factory",
      panelId: "marketplace-panel",
    },
    { value: "purchase-orders", label: "Purchase orders", panelId: "marketplace-panel" },
  ] as const;

  const changeTab = (tab: MarketplaceTab) => {
    const query = new URLSearchParams({ tab });
    if (mode) query.set("mode", mode);
    if (marketplaceAccountId) query.set("marketplaceAccountId", marketplaceAccountId);
    router.push(`/workspace/${encodeURIComponent(workspaceId)}/marketplace?${query.toString()}`);
  };

  return (
    <Tabs
      tabs={tabs}
      value={selected}
      onChange={changeTab}
      ariaLabel="Marketplace sections"
      scrollable
    />
  );
}
