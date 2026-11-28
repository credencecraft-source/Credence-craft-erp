"use client";

import { useActionState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import {
  acceptMarketplaceListingAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";

type OrganizationOption = {
  marketplaceAccountId: string;
  displayName: string;
};

export default function MarketplaceAcceptanceForm({
  workspaceId,
  listingId,
  marketplaceAccounts,
  suggestedQuantity,
  suggestedUnit,
  mode,
}: {
  workspaceId: string;
  listingId: string;
  marketplaceAccounts: OrganizationOption[];
  suggestedQuantity?: string | null;
  suggestedUnit?: string | null;
  mode: "factory" | "order";
}) {
  const action = acceptMarketplaceListingAction.bind(null, workspaceId);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(action, {});

  if (marketplaceAccounts.length === 0) {
    return (
      <Card>
        <h2 className="text-lg font-semibold text-[var(--erp-text)]">Request / Accept Listing Terms</h2>
        <p className="mt-2 text-sm text-[var(--erp-muted)]">
          An active, verified organization with Marketplace permission is required.
        </p>
      </Card>
    );
  }

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-[var(--erp-text)]">Request / Accept Listing Terms</h2>
        <p className="mt-1 text-sm text-[var(--erp-muted)]">
          Submit terms for this Marketplace listing. This creates a Marketplace acceptance, not an inquiry or ERP sales document.
        </p>
      </div>
      <form action={formAction} className="space-y-4">
        {state.error ? <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p> : null}
        <input type="hidden" name="listingId" value={listingId} />
        <input type="hidden" name="marketplaceAccountId" value={marketplaceAccounts[0].marketplaceAccountId} />
        <input type="hidden" name="mode" value={mode} />
        <div className="grid gap-4 md:grid-cols-2">
          <Input name="quantity" label="Required quantity" type="number" min="0.001" step="0.001" required defaultValue={suggestedQuantity ?? ""} />
          <Input name="unit" label="Quantity unit" required maxLength={40} defaultValue={suggestedUnit ?? ""} placeholder="e.g. PCS, KG, METRE" />
          <Input name="targetDate" label="Required date" type="date" />
        </div>
        <Textarea name="message" label="Listing terms and requirements" required maxLength={3000} rows={4} placeholder="Add brand, specification, delivery, or styling requirements." />
        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            {pending ? "Submitting..." : "Submit listing terms"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
