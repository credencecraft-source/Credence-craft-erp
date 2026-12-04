"use client";

import Link from "next/link";
import { useActionState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import {
  createMarketplaceListingAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";

type OrganizationOption = {
  marketplaceAccountId: string;
  displayName: string;
};

export default function MarketplaceListingForm({
  workspaceId,
  marketplaceAccounts,
  moduleKey,
  mode = "factory",
}: {
  workspaceId: string;
  marketplaceAccounts: OrganizationOption[];
  moduleKey: string;
  mode?: "factory" | "order";
}) {
  const action = createMarketplaceListingAction.bind(null, workspaceId);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(
    action,
    {},
  );
  const marketplacePath = `/workspace/${encodeURIComponent(workspaceId)}/marketplace?tab=my-listings&mode=${mode}${marketplaceAccounts[0] ? `&marketplaceAccountId=${encodeURIComponent(marketplaceAccounts[0].marketplaceAccountId)}` : ""}`;
  const isFactoryMode = mode === "factory";
  const providerType = isFactoryMode ? "BRAND" : "FACTORY";
  const category = isFactoryMode ? "FINISHED_GOODS" : "FACTORY_CAPACITY";

  return (
    <Card>
      <form action={formAction} className="space-y-6">
        {state.error ? (
          <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p>
        ) : null}
        <input type="hidden" name="marketplaceAccountId" value={marketplaceAccounts[0]?.marketplaceAccountId ?? ""} />
        <input type="hidden" name="moduleKey" value={moduleKey} />
        <input type="hidden" name="providerType" value={providerType} />
        <input type="hidden" name="category" value={category} />
        <input type="hidden" name="mode" value={mode} />

        <div className="grid gap-4 md:grid-cols-2">
          {isFactoryMode ? (
            <>
              <Input name="title" label="Order title" required maxLength={180} />
              <Input name="brandName" label="Brand or corporate name" maxLength={120} />
              <Input name="minimumOrderQuantity" label="Order quantity" type="number" min="0.001" step="0.001" />
              <Input name="unit" label="Quantity unit" maxLength={40} placeholder="e.g. PCS" />
              <Input name="price" label="Indicative unit price (optional)" type="number" min="0.01" step="0.01" />
            </>
          ) : (
            <>
              <Input name="title" label="Factory capacity title" required maxLength={180} />
              <Input name="capacityMonth" label="Capacity month" type="month" required />
              <Input name="capacityQuantity" label="Available capacity" type="number" min="0.001" step="0.001" required />
              <Input name="unit" label="Capacity unit" required maxLength={40} placeholder="e.g. PCS, KG" />
              <Input name="price" label="Indicative unit price (optional)" type="number" min="0.01" step="0.01" />
            </>
          )}
          <Input name="currency" label="Currency" defaultValue="INR" maxLength={3} />
          <Input name="locationCity" label="City" maxLength={100} />
          <Input name="locationState" label="State / region" maxLength={100} />
          <Input name="locationCountry" label="Country" maxLength={100} />
        </div>

        <Textarea
          name="description"
          label={isFactoryMode ? "Order details" : "Factory capacity details"}
          required
          maxLength={5000}
          rows={5}
          hint={isFactoryMode
            ? "Describe the style, specifications, quantity, and delivery requirements."
            : "Describe processes, floor capacity, lead time, certifications, and available dates."}
        />
        <Textarea
          name="specifications"
          label="Specifications (optional)"
          maxLength={5000}
          rows={4}
        />

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Link href={marketplacePath}>
            <Button type="button" variant="secondary">Cancel</Button>
          </Link>
          <Button type="submit" disabled={pending}>
            {pending ? "Publishing..." : isFactoryMode ? "Create order" : "Add capacity"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
