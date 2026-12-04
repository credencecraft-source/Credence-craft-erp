"use client";

import { useState } from "react";
import { useActionState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import {
  saveMarketplaceFactoryCapacityEntryAction,
  updateMarketplaceFactoryProfileAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";
import type { MarketplaceAccountProfileView } from "./advanced-marketplace-workspace";

type ProfileSection =
  | "FACTORY_DETAILS"
  | "ADDRESS_GST"
  | "CERTIFICATIONS"
  | "MANPOWER"
  | "CAPACITY"
  | "SPECIALIZED_IN";
type ProfileFormSection = Exclude<ProfileSection, "CAPACITY">;

export type MarketplaceFactoryCapacityEntryView = {
  id: string;
  capacityMonth: string;
  capacityQuantity: string;
  totalCapacity: string;
  bookedCapacity: string;
  unit: string;
  notes: string | null;
};

const MONTH_LABELS = Array.from({ length: 12 }, (_, index) =>
  new Date(2024, index, 1).toLocaleString(undefined, { month: "long" }),
);

export default function MarketplaceFactoryProfileEditor({
  workspaceId,
  organizationId,
  marketplaceAccountId,
  moduleKey,
  profile,
  section,
  capacityEntries,
}: {
  workspaceId: string;
  organizationId?: string;
  marketplaceAccountId: string;
  moduleKey: string;
  profile: MarketplaceAccountProfileView | null;
  section: ProfileSection;
  capacityEntries: MarketplaceFactoryCapacityEntryView[];
}) {
  if (section === "CAPACITY") {
    return (
      <CapacityCalendar
        workspaceId={workspaceId}
        marketplaceAccountId={marketplaceAccountId}
        moduleKey={moduleKey}
        entries={capacityEntries}
      />
    );
  }

  if (section === "MANPOWER") {
    return (
      <ProfileSectionForm
        workspaceId={workspaceId}
        organizationId={organizationId}
        marketplaceAccountId={marketplaceAccountId}
        profile={profile}
        section={section}
      />
    );
  }

  return (
    <ProfileSectionForm
      workspaceId={workspaceId}
      organizationId={organizationId}
      marketplaceAccountId={marketplaceAccountId}
      profile={profile}
      section={section}
    />
  );
}

function ProfileSectionForm({
  workspaceId,
  organizationId,
  marketplaceAccountId,
  profile,
  section,
}: {
  workspaceId: string;
  organizationId?: string;
  marketplaceAccountId: string;
  profile: MarketplaceAccountProfileView | null;
  section: ProfileFormSection;
}) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(
    updateMarketplaceFactoryProfileAction.bind(null, workspaceId),
    {},
  );

  const headings: Record<ProfileFormSection, string> = {
    FACTORY_DETAILS: "Factory Details",
    ADDRESS_GST: "Address & GST",
    CERTIFICATIONS: "Certifications",
    MANPOWER: "Manpower",
    SPECIALIZED_IN: "Specialized In",
  };
  const values: Record<ProfileFormSection, Array<[string, string]>> = {
    FACTORY_DETAILS: [
      ["Factory name", profile?.displayName || "Not provided"],
      ["Email", profile?.accountEmail || "Not provided"],
      ["Phone", profile?.mobileNumber || "Not provided"],
      ["Company profile", profile?.companyProfile || "Not provided"],
    ],
    ADDRESS_GST: [
      ["Address line 1", profile?.addressLine1 || "Not provided"],
      ["Address line 2", profile?.addressLine2 || "Not provided"],
      ["City", profile?.city || "Not provided"],
      ["State", profile?.state || "Not provided"],
      ["Country", profile?.country || "Not provided"],
      ["Postal code", profile?.pinCode || "Not provided"],
      ["GST number", profile?.gstNumber || "Not provided"],
    ],
    CERTIFICATIONS: [["Certifications", profile?.certificationsText || "Not provided"]],
    MANPOWER: [
      ["Total manpower", profile?.totalManpower?.toString() || "Not provided"],
      ["Skilled manpower", profile?.skilledManpower?.toString() || "Not provided"],
      ["Production lines", profile?.productionLines?.toString() || "Not provided"],
    ],
    SPECIALIZED_IN: [["Specialized in", profile?.specializedInText || "Not provided"]],
  };

  return (
    <Card className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">{headings[section]}</h3>
        <Button
          type="button"
          variant={editing ? "secondary" : "outline"}
          size="sm"
          onClick={() => setEditing((current) => !current)}
        >
          {editing ? "Cancel" : "Edit"}
        </Button>
      </header>

      {editing ? (
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
          {organizationId ? <input type="hidden" name="organizationId" value={organizationId} /> : null}
          <input type="hidden" name="section" value={section} />
          {section === "FACTORY_DETAILS" ? (
            <div className="space-y-4">
              <Input name="displayName" label="Factory name" required maxLength={255} defaultValue={profile?.displayName ?? ""} />
              <Input name="email" label="Email" type="email" textCase="preserve" maxLength={320} defaultValue={profile?.accountEmail ?? ""} />
              <Input name="mobileNumber" label="Phone" maxLength={50} defaultValue={profile?.mobileNumber ?? ""} />
              <Textarea name="companyProfile" label="Company profile" rows={5} maxLength={5000} defaultValue={profile?.companyProfile ?? ""} />
            </div>
          ) : section === "ADDRESS_GST" ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Input name="addressLine1" label="Address line 1" maxLength={255} defaultValue={profile?.addressLine1 ?? ""} />
              <Input name="addressLine2" label="Address line 2" maxLength={255} defaultValue={profile?.addressLine2 ?? ""} />
              <Input name="city" label="City" maxLength={100} defaultValue={profile?.city ?? ""} />
              <Input name="state" label="State" maxLength={100} defaultValue={profile?.state ?? ""} />
              <Input name="country" label="Country" maxLength={100} defaultValue={profile?.country ?? ""} />
              <Input name="postalCode" label="Postal code" maxLength={20} defaultValue={profile?.pinCode ?? ""} />
              <Input name="gstNumber" label="GST number" required={Boolean(organizationId)} maxLength={50} defaultValue={profile?.gstNumber ?? ""} />
            </div>
          ) : section === "CERTIFICATIONS" ? (
            <Textarea
              name="certificationsText"
              label="Certifications"
              rows={6}
              maxLength={5000}
              hint="Enter one certification per line."
              defaultValue={profile?.certificationsText ?? ""}
            />
          ) : section === "MANPOWER" ? (
            <div className="grid gap-4 md:grid-cols-3">
              <Input name="totalManpower" label="Total manpower" type="number" min="0" max="1000000" step="1" defaultValue={profile?.totalManpower ?? ""} />
              <Input name="skilledManpower" label="Skilled manpower" type="number" min="0" max="1000000" step="1" defaultValue={profile?.skilledManpower ?? ""} />
              <Input name="productionLines" label="Production lines" type="number" min="0" max="1000000" step="1" defaultValue={profile?.productionLines ?? ""} />
            </div>
          ) : (
            <Textarea
              name="specializedInText"
              label="Specialized in"
              rows={6}
              maxLength={5000}
              hint="Enter one specialization per line."
              defaultValue={profile?.specializedInText ?? ""}
            />
          )}

          {state.error ? <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p> : null}
          {state.success ? <p role="status" className="text-sm text-[var(--erp-success)]">{state.success}</p> : null}
          <div className="flex justify-end">
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      ) : (
        <dl className="grid gap-4 sm:grid-cols-2">
          {values[section].map(([label, value]) => (
            <div key={label} className="min-w-0 space-y-1">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">{label}</dt>
              <dd className="whitespace-pre-wrap break-words text-sm text-[var(--erp-text)]">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}

function CapacityCalendar({
  workspaceId,
  marketplaceAccountId,
  moduleKey,
  entries,
}: {
  workspaceId: string;
  marketplaceAccountId: string;
  moduleKey: string;
  entries: MarketplaceFactoryCapacityEntryView[];
}) {
  const initialYear = new Date().getFullYear();
  const [year, setYear] = useState(initialYear);
  const entryByMonth = new Map(entries.map((entry) => [entry.capacityMonth, entry]));

  return (
    <Card className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Capacity Calendar</h3>
          <p className="mt-1 text-xs text-[var(--erp-muted)]">Plan the factory’s available monthly production capacity.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setYear((value) => value - 1)} aria-label="Previous year">Previous</Button>
          <span className="min-w-12 text-center text-sm font-semibold tabular-nums">{year}</span>
          <Button type="button" variant="secondary" size="sm" onClick={() => setYear((value) => value + 1)} aria-label="Next year">Next</Button>
        </div>
      </header>

      <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {MONTH_LABELS.map((monthName, index) => {
          const month = `${year}-${String(index + 1).padStart(2, "0")}`;
          return (
            <CapacityMonthCard
              key={month}
              workspaceId={workspaceId}
              marketplaceAccountId={marketplaceAccountId}
              moduleKey={moduleKey}
              month={month}
              monthLabel={monthName}
              entry={entryByMonth.get(month) ?? null}
            />
          );
        })}
      </div>
    </Card>
  );
}

function CapacityMonthCard({
  workspaceId,
  marketplaceAccountId,
  moduleKey,
  month,
  monthLabel,
  entry,
}: {
  workspaceId: string;
  marketplaceAccountId: string;
  moduleKey: string;
  month: string;
  monthLabel: string;
  entry: MarketplaceFactoryCapacityEntryView | null;
}) {
  const [totalCapacity, setTotalCapacity] = useState(entry?.totalCapacity ?? entry?.capacityQuantity ?? "");
  const [bookedCapacity, setBookedCapacity] = useState(entry?.bookedCapacity ?? "0");
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(
    saveMarketplaceFactoryCapacityEntryAction.bind(null, workspaceId),
    {},
  );
  const totalMilliunits = parseCapacityMilliunits(totalCapacity);
  const bookedMilliunits = parseCapacityMilliunits(bookedCapacity);
  const bookedExceedsTotal = totalMilliunits !== null
    && bookedMilliunits !== null
    && bookedMilliunits > totalMilliunits;
  const canSave = totalMilliunits !== null
    && bookedMilliunits !== null
    && !bookedExceedsTotal;
  const availableCapacity = canSave
    ? formatCapacityMilliunits(totalMilliunits - bookedMilliunits)
    : null;
  const unit = entry?.unit ?? "PIECES";

  return (
    <Card className="min-w-0 space-y-4 p-4">
      <h4 className="text-sm font-semibold">{monthLabel}</h4>
      <form action={formAction} className="space-y-3">
      <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
      <input type="hidden" name="moduleKey" value={moduleKey} />
      {entry ? <input type="hidden" name="entryId" value={entry.id} /> : null}
      <input type="hidden" name="capacityMonth" value={month} />
      <input type="hidden" name="unit" value={unit} />
      <input type="hidden" name="notes" value={entry?.notes ?? ""} />
      <Input
        name="totalCapacity"
        label="Total capacity"
        type="number"
        min="0.001"
        max="99999999999.999"
        step="0.001"
        required
        value={totalCapacity}
        onChange={(event) => setTotalCapacity(event.target.value)}
      />
      <Input
        name="bookedCapacity"
        label="Already booked"
        type="number"
        min="0"
        max={totalCapacity || "99999999999.999"}
        step="0.001"
        required
        value={bookedCapacity}
        onChange={(event) => setBookedCapacity(event.target.value)}
      />
      <p className="text-sm font-medium text-[var(--erp-text)]" aria-live="polite">
        Available balance: {availableCapacity === null ? "—" : `${availableCapacity} ${unit}`}
      </p>
      {bookedExceedsTotal ? (
        <p role="alert" className="text-sm text-[var(--erp-danger)]">
          Already booked capacity cannot exceed total capacity.
        </p>
      ) : null}
      {state.error ? <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p> : null}
      {state.success ? <p role="status" className="text-sm text-[var(--erp-success)]">{state.success}</p> : null}
      <Button type="submit" size="sm" disabled={pending || !canSave}>
        {pending ? "Saving..." : "Save capacity"}
      </Button>
      </form>
    </Card>
  );
}

function parseCapacityMilliunits(value: string) {
  if (!/^\d{1,11}(?:\.\d{1,3})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 1000 + Number(fraction.padEnd(3, "0"));
}

function formatCapacityMilliunits(value: number) {
  const whole = Math.floor(value / 1000);
  const fraction = String(value % 1000).padStart(3, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}
