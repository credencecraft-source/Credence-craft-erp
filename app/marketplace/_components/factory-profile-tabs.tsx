"use client";

import { useId, useState, type ReactNode } from "react";

import Tabs from "@/components/ui/Tabs";

const FACTORY_PROFILE_TABS = [
  { value: "factory-details", label: "Factory Details" },
  { value: "address-gst", label: "Address & GST" },
  { value: "products", label: "Products" },
  { value: "certifications", label: "Certifications" },
  { value: "manpower", label: "Manpower" },
  { value: "capacity", label: "Capacity" },
  { value: "specialized-in", label: "Specialized In" },
  { value: "capabilities", label: "Capabilities" },
] as const;

type FactoryProfileTab = (typeof FACTORY_PROFILE_TABS)[number]["value"];

type FactoryProfileTabsProps = {
  factoryDetails: ReactNode;
  addressGst: ReactNode;
  products: ReactNode;
  certifications: ReactNode;
  manpower: ReactNode;
  capacity: ReactNode;
  specializedIn: ReactNode;
  capabilities: ReactNode;
};

export default function FactoryProfileTabs({
  factoryDetails,
  addressGst,
  products,
  certifications,
  manpower,
  capacity,
  specializedIn,
  capabilities,
}: FactoryProfileTabsProps) {
  const [activeTab, setActiveTab] = useState<FactoryProfileTab>("factory-details");
  const idPrefix = useId();
  const panelId = `${idPrefix}-panel`;
  const tabs = FACTORY_PROFILE_TABS.map((tab) => ({
    ...tab,
    id: `${idPrefix}-${tab.value}`,
    panelId,
  }));
  const panels: Record<FactoryProfileTab, ReactNode> = {
    "factory-details": factoryDetails,
    "address-gst": addressGst,
    products,
    certifications,
    manpower,
    capacity,
    "specialized-in": specializedIn,
    capabilities,
  };

  return (
    <section className="space-y-4" aria-label="Factory profile sections">
      <div className="marketplace-factory-profile-tabs">
        <Tabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Factory profile sections"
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
    </section>
  );
}
