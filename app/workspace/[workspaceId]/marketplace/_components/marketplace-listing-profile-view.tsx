"use client";

import { useState } from "react";

import Card from "@/components/ui/Card";
import Tabs from "@/components/ui/Tabs";

type FactoryProfileView = {
  displayName: string;
  email: string | null;
  mobileNumber: string | null;
  gstNumber: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postalCode: string | null;
  companyProfile: string | null;
  certificationsText: string | null;
  specializedInText: string | null;
  totalManpower: number | null;
  skilledManpower: number | null;
  productionLines: number | null;
};

type FactoryCatalogItemView = {
  id: string;
  category: string;
  subcategory: string;
  gender: string;
  styleName: string;
};

type CapacityEntryView = {
  id: string;
  month: string;
  totalCapacity: string;
  bookedCapacity: string;
  quantity: string;
  unit: string;
  notes: string | null;
};

const FACTORY_PROFILE_TABS = [
  { value: "factory-details", label: "Factory Details" },
  { value: "address-gst", label: "Address & GST" },
  { value: "products", label: "Products" },
  { value: "certifications", label: "Certifications" },
  { value: "manpower", label: "Manpower" },
  { value: "capacity", label: "Capacity" },
  { value: "specialized-in", label: "Specialized In" },
] as const;

type FactoryProfileTab = (typeof FACTORY_PROFILE_TABS)[number]["value"];

export default function MarketplaceListingProfileView({
  profile,
  catalogItems,
  capacityEntries,
}: {
  profile: FactoryProfileView;
  catalogItems: FactoryCatalogItemView[];
  capacityEntries: CapacityEntryView[];
}) {
  const [activeTab, setActiveTab] = useState<FactoryProfileTab>("factory-details");

  return (
    <section className="space-y-5" aria-label="Factory profile">
      <Tabs
        tabs={FACTORY_PROFILE_TABS}
        value={activeTab}
        onChange={setActiveTab}
        ariaLabel="Factory profile sections"
        scrollable
        compact
      />
      <div role="tabpanel" className="min-w-0">
        {activeTab === "factory-details" ? (
          <ProfileCard
            title="Factory Details"
            fields={[
              ["Factory name", profile.displayName],
              ["Email", profile.email],
              ["Phone", profile.mobileNumber],
              ["Company profile", profile.companyProfile],
            ]}
          />
        ) : activeTab === "address-gst" ? (
          <ProfileCard
            title="Address & GST"
            fields={[
              ["Address line 1", profile.addressLine1],
              ["Address line 2", profile.addressLine2],
              ["City", profile.city],
              ["State", profile.state],
              ["Country", profile.country],
              ["Postal code", profile.postalCode],
              ["GST number", profile.gstNumber],
            ]}
          />
        ) : activeTab === "products" ? (
          <FactoryProducts items={catalogItems} />
        ) : activeTab === "certifications" ? (
          <ProfileCard title="Certifications" fields={[["Certifications", profile.certificationsText]]} />
        ) : activeTab === "manpower" ? (
          <ProfileCard
            title="Manpower"
            fields={[
              ["Total manpower", profile.totalManpower],
              ["Skilled manpower", profile.skilledManpower],
              ["Production lines", profile.productionLines],
            ]}
          />
        ) : activeTab === "capacity" ? (
          <CapacityAvailability entries={capacityEntries} />
        ) : (
          <ProfileCard title="Specialized In" fields={[["Specialized in", profile.specializedInText]]} />
        )}
      </div>
    </section>
  );
}

function ProfileCard({
  title,
  fields,
}: {
  title: string;
  fields: Array<[string, string | number | null]>;
}) {
  return (
    <Card className="space-y-4">
      <h2 className="text-sm font-semibold">{title}</h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <div key={label} className="min-w-0 space-y-1">
            <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">{label}</dt>
            <dd className="whitespace-pre-wrap break-words text-sm text-[var(--erp-text)]">
              {value === null || value === "" ? "Not provided" : value}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function FactoryProducts({ items }: { items: FactoryCatalogItemView[] }) {
  return items.length ? (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <Card key={item.id} className="space-y-2 p-4">
          <h2 className="text-sm font-semibold">{item.styleName}</h2>
          <p className="text-xs text-[var(--erp-muted)]">
            {item.category} / {item.subcategory} / {item.gender}
          </p>
        </Card>
      ))}
    </div>
  ) : (
    <Card>
      <p className="text-sm text-[var(--erp-muted)]">No factory catalog products have been published.</p>
    </Card>
  );
}

function CapacityAvailability({ entries }: { entries: CapacityEntryView[] }) {
  return entries.length ? (
    <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Monthly capacity cards">
      {entries.map((entry) => (
        <Card key={entry.id} className="min-w-0 space-y-4 p-4">
          <h2 className="text-sm font-semibold">{formatMonth(entry.month)}</h2>
          <dl className="grid gap-3">
            <CapacityValue label="Total capacity" value={entry.totalCapacity} unit={entry.unit} />
            <CapacityValue label="Already booked" value={entry.bookedCapacity} unit={entry.unit} />
            <CapacityValue label="Available balance" value={entry.quantity} unit={entry.unit} />
          </dl>
          <div className="border-t border-[var(--erp-border)] pt-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Notes</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--erp-text)]">{entry.notes || "Not provided"}</p>
          </div>
        </Card>
      ))}
    </div>
  ) : (
    <Card>
      <p className="text-sm text-[var(--erp-muted)]">
        No month-wise capacity availability has been published by this factory.
      </p>
    </Card>
  );
}

export function MarketplaceListingCapacityCards({ entries }: { entries: CapacityEntryView[] }) {
  return <CapacityAvailability entries={entries} />;
}

function CapacityValue({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium tabular-nums text-[var(--erp-text)]">
        {value} {unit}
      </dd>
    </div>
  );
}

function formatMonth(month: string) {
  const date = new Date(`${month}-01T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return month;
  return date.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
