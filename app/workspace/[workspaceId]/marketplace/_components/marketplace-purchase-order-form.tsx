"use client";

import { useActionState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import {
  submitMarketplacePurchaseOrderAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";

export default function MarketplacePurchaseOrderForm({
  workspaceId,
  marketplaceAccountId,
  confirmationId,
  quantity,
  unit,
  price,
  currency,
  mode,
}: {
  workspaceId: string;
  marketplaceAccountId: string;
  confirmationId: string;
  quantity: string;
  unit: string;
  price: string;
  currency: string;
  mode: "factory" | "order";
}) {
  const action = submitMarketplacePurchaseOrderAction.bind(null, workspaceId);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(action, {});

  return (
    <Card className="space-y-4">
      {state.error ? <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p> : null}
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
        <input type="hidden" name="confirmationId" value={confirmationId} />
        <input type="hidden" name="mode" value={mode} />
        <div className="grid gap-4 md:grid-cols-2">
          <Input name="purchaseOrderNumber" label="Customer purchase order number" required maxLength={80} />
          <Input name="quantity" label="Purchase order quantity" type="number" min="0.001" step="0.001" required defaultValue={quantity} />
          <Input name="unit" label="Quantity unit" required maxLength={40} defaultValue={unit} />
          <Input name="price" label="Purchase order unit price" type="number" min="0.01" step="0.01" required defaultValue={price} />
          <Input name="currency" label="Currency" required maxLength={3} defaultValue={currency} />
          <Input name="deliveryDate" label="Required delivery date" type="date" />
        </div>
        <Textarea name="notes" label="Purchase order notes" required maxLength={5000} rows={4} />
        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>{pending ? "Submitting..." : "Submit purchase order"}</Button>
        </div>
      </form>
    </Card>
  );
}
