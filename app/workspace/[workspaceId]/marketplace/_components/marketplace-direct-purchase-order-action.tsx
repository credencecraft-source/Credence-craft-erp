"use client";

import { useActionState } from "react";

import Button from "@/components/ui/Button";
import {
  submitDirectMarketplacePurchaseOrderAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";

export default function MarketplaceDirectPurchaseOrderAction({
  workspaceId,
  marketplaceAccountId,
  confirmationId,
  mode,
}: {
  workspaceId: string;
  marketplaceAccountId: string;
  confirmationId: string;
  mode: "factory" | "order";
}) {
  const action = submitDirectMarketplacePurchaseOrderAction.bind(null, workspaceId);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(action, {});

  return (
    <form action={formAction} className="flex justify-end">
      {state.error ? <p role="alert" className="mr-auto text-sm text-[var(--erp-danger)]">{state.error}</p> : null}
      <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
      <input type="hidden" name="confirmationId" value={confirmationId} />
      <input type="hidden" name="mode" value={mode} />
      <Button type="submit" disabled={pending}>
        {pending ? "Sending..." : "Create and send purchase order"}
      </Button>
    </form>
  );
}
