"use client";

import { useActionState } from "react";

import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import {
  archiveMarketplaceListingAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";

export default function MarketplaceLifecycleAction({
  workspaceId,
  marketplaceAccountId,
  recordId,
  mode,
}: {
  workspaceId: string;
  marketplaceAccountId: string;
  recordId: string;
  mode: "factory" | "order";
}) {
  const action = archiveMarketplaceListingAction.bind(null, workspaceId);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(
    action,
    {},
  );
  const actionLabel = "Archive listing";
  const confirmationLabel = "I confirm this listing should no longer appear in discovery.";

  return (
    <form action={formAction} className="space-y-3 border-t border-[var(--erp-border)] pt-4">
      {state.error ? (
        <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p>
      ) : null}
      <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
      <input type="hidden" name="recordId" value={recordId} />
      <input type="hidden" name="mode" value={mode} />
      <Checkbox
        className="mt-1 self-start"
        name="confirm"
        value="yes"
        required
        label={confirmationLabel}
      />
      <div className="flex justify-end">
        <Button type="submit" variant="destructive" disabled={pending}>
          {pending ? "Updating..." : actionLabel}
        </Button>
      </div>
    </form>
  );
}
