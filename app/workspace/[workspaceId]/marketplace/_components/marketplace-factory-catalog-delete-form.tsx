"use client";

import { useActionState } from "react";

import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import {
  deleteMarketplaceFactoryCatalogItemAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";

export default function MarketplaceFactoryCatalogDeleteForm({
  workspaceId,
  marketplaceAccountId,
  moduleKey,
  itemId,
}: {
  workspaceId: string;
  marketplaceAccountId: string;
  moduleKey: string;
  itemId: string;
}) {
  const action = deleteMarketplaceFactoryCatalogItemAction.bind(null, workspaceId);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(
    action,
    {},
  );

  return (
    <form action={formAction} className="space-y-3">
      {state.error ? (
        <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p>
      ) : null}
      <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
      <input type="hidden" name="moduleKey" value={moduleKey} />
      <input type="hidden" name="itemId" value={itemId} />
      <Checkbox
        name="confirm"
        value="yes"
        required
        label="I understand this permanently deletes the catalog item."
      />
      <Button type="submit" variant="destructive" disabled={pending}>
        {pending ? "Deleting..." : "Delete catalog item"}
      </Button>
    </form>
  );
}
