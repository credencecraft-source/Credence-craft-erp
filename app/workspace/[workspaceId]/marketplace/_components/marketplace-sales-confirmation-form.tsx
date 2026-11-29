"use client";

import { useActionState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import {
  issueMarketplaceSalesConfirmationAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";

export default function MarketplaceSalesConfirmationForm({
  workspaceId,
  marketplaceAccountId,
  acceptanceId,
  quantity,
  unit,
  mode,
}: {
  workspaceId: string;
  marketplaceAccountId: string;
  acceptanceId: string;
  quantity: string;
  unit: string;
  mode: "factory" | "order";
}) {
  const action = issueMarketplaceSalesConfirmationAction.bind(null, workspaceId);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(action, {});

  return (
    <Card className="space-y-4">
      {state.error ? <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p> : null}
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
        <input type="hidden" name="acceptanceId" value={acceptanceId} />
        <input type="hidden" name="mode" value={mode} />
        <div className="grid gap-4 md:grid-cols-2">
          <Input name="confirmationNumber" label="Sales confirmation number" required maxLength={80} />
          <Input name="quantity" label="Confirmed quantity" type="number" min="0.001" step="0.001" required defaultValue={quantity} />
          <Input name="unit" label="Quantity unit" required maxLength={40} defaultValue={unit} />
          <Input name="price" label="Confirmed unit price" type="number" min="0.01" step="0.01" required />
          <Input name="currency" label="Currency" required maxLength={3} defaultValue="INR" />
          <Input name="deliveryDate" label="Expected delivery date" type="date" />
        </div>
        <Textarea name="terms" label="Sales confirmation terms" required maxLength={5000} rows={4} />
        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>{pending ? "Issuing..." : "Issue sales confirmation"}</Button>
        </div>
      </form>
    </Card>
  );
}
