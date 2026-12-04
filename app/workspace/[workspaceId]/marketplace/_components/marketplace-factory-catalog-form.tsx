"use client";

import Link from "next/link";
import { useActionState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import MarketplaceFactoryCatalogPhoto from "./marketplace-factory-catalog-photo";
import {
  createMarketplaceFactoryCatalogItemAction,
  updateMarketplaceFactoryCatalogItemAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";

type CatalogItem = {
  id: string;
  category: string;
  subcategory: string;
  gender: string;
  styleName: string;
  photoUrl: string | null;
  hasPhoto: boolean;
};

const GENDER_OPTIONS = [
  { value: "MEN", label: "Men" },
  { value: "WOMEN", label: "Women" },
  { value: "BOYS", label: "Boys" },
  { value: "GIRLS", label: "Girls" },
  { value: "UNISEX", label: "Unisex" },
];

export default function MarketplaceFactoryCatalogForm({
  workspaceId,
  organizationId,
  marketplaceAccountId,
  moduleKey,
  displayName,
  mode,
  item,
}: {
  workspaceId: string;
  organizationId?: string;
  marketplaceAccountId: string;
  moduleKey: string;
  displayName: string;
  mode: "create" | "edit";
  item?: CatalogItem;
}) {
  const action = mode === "create"
    ? createMarketplaceFactoryCatalogItemAction.bind(null, workspaceId)
    : updateMarketplaceFactoryCatalogItemAction.bind(null, workspaceId);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(
    action,
    {},
  );
  const organizationQuery = organizationId ? `&organizationId=${encodeURIComponent(organizationId)}` : "";
  const moduleQuery = `&serviceModule=${encodeURIComponent(moduleKey)}`;
  const marketplacePath = `/workspace/${encodeURIComponent(workspaceId)}/marketplace?tab=${organizationId ? "profile" : "my-listings"}&mode=order&marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}${organizationQuery}${moduleQuery}`;
  const cancelHref = item
    ? `/workspace/${encodeURIComponent(workspaceId)}/marketplace/factory-catalog/${encodeURIComponent(item.id)}?marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}${organizationId ? `&organizationId=${encodeURIComponent(organizationId)}` : ""}${moduleQuery}`
    : marketplacePath;

  return (
    <Card>
      <form action={formAction} encType="multipart/form-data" className="space-y-6">
        {state.error ? (
          <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p>
        ) : null}
        <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
        <input type="hidden" name="moduleKey" value={moduleKey} />
        {organizationId ? <input type="hidden" name="organizationId" value={organizationId} /> : null}
        {item ? <input type="hidden" name="itemId" value={item.id} /> : null}
        <p className="text-sm text-[var(--erp-muted)]">Organization: {displayName}</p>

        <div className="grid gap-4 md:grid-cols-2">
          <Input
            name="styleName"
            label="Style name"
            required
            maxLength={180}
            defaultValue={item?.styleName}
          />
          <Input
            name="category"
            label="Category"
            required
            maxLength={100}
            defaultValue={item?.category}
          />
          <Input
            name="subcategory"
            label="Subcategory"
            required
            maxLength={100}
            defaultValue={item?.subcategory}
          />
          <Select
            name="gender"
            label="Gender"
            required
            defaultValue={item?.gender ?? ""}
            options={[{ value: "", label: "Select gender" }, ...GENDER_OPTIONS]}
          />
        </div>

        {item?.hasPhoto ? (
          <div className="max-w-sm space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Current photo</p>
            <MarketplaceFactoryCatalogPhoto src={item.photoUrl} alt={item.styleName} />
          </div>
        ) : null}

        <Input
          name="photo"
          type="file"
          label={item?.hasPhoto ? "Replace photo (optional)" : "Product photo"}
          accept="image/jpeg,image/png,image/gif,image/webp"
          required={mode === "create" || !item?.hasPhoto}
          hint="JPEG, PNG, GIF, or WebP; maximum 500 KB."
        />
        {item?.hasPhoto ? (
          <Checkbox
            name="removePhoto"
            value="yes"
            label="Remove the current photo"
          />
        ) : null}

        <div className="flex flex-wrap justify-end gap-3">
          <Link href={cancelHref}>
            <Button type="button" variant="secondary">Cancel</Button>
          </Link>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving..." : mode === "create" ? "Add to Factory Catalog" : "Save changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
