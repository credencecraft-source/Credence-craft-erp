"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";

import Tabs from "@/components/ui/Tabs";

const BRAND_PROFILE_TABS = [
  { value: "brand-profile", label: "Brand Profile" },
  { value: "orders", label: "Orders" },
  { value: "product-categories", label: "Product Categories" },
  { value: "payment-terms", label: "Payment Terms" },
] as const;

type BrandProfileTab = (typeof BRAND_PROFILE_TABS)[number]["value"];

export default function MarketplaceBrandProfileTabs({
  brandProfile,
  orders,
  productCategories,
  paymentTerms,
}: {
  brandProfile: ReactNode;
  orders: ReactNode;
  productCategories: ReactNode;
  paymentTerms: ReactNode;
}) {
  const [activeTab, setActiveTab] = useState<BrandProfileTab>("brand-profile");
  const idPrefix = useId();
  const panelId = `${idPrefix}-panel`;
  const tabs = BRAND_PROFILE_TABS.map((tab) => ({
    ...tab,
    id: `${idPrefix}-${tab.value}`,
    panelId,
  }));
  const panels: Record<BrandProfileTab, ReactNode> = {
    "brand-profile": brandProfile,
    orders,
    "product-categories": productCategories,
    "payment-terms": paymentTerms,
  };

  return (
    <div className="space-y-6">
      <div className="marketplace-factory-profile-tabs">
        <Tabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Brand profile sections"
          scrollable
          compact
        />
      </div>
      <div
        id={panelId}
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`${idPrefix}-${activeTab}`}
        className="min-w-0"
      >
        {panels[activeTab]}
      </div>
    </div>
  );
}
