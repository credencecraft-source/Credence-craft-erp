import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Page from "@/components/ui/Page";
import Section from "@/components/ui/Section";
import { requireSessionUser } from "@/lib/auth/session-manager";
import {
  getMarketplaceFactoryCatalogItem,
  listMarketplaceWriteAccounts,
  MarketplaceError,
} from "@/lib/services/marketplace/marketplace-service";
import { isMarketplaceServiceModuleKey } from "@/lib/services/marketplace/marketplace-service-module-catalog";
import MarketplaceFactoryCatalogDeleteForm from "../../_components/marketplace-factory-catalog-delete-form";
import MarketplaceFactoryCatalogPhoto from "../../_components/marketplace-factory-catalog-photo";

const NOTICE_MESSAGES: Record<string, string> = {
  "factory-catalog-item-created": "The catalog item was added.",
  "factory-catalog-item-updated": "The catalog item was updated.",
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function MarketplaceFactoryCatalogDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string; catalogItemId: string }>;
  searchParams?: Promise<{
    marketplaceAccountId?: string | string[];
    organizationId?: string | string[];
    notice?: string | string[];
    serviceModule?: string | string[];
  }>;
}) {
  const { workspaceId, catalogItemId } = await params;
  const query = (await searchParams) ?? {};
  const marketplaceAccountId = firstValue(query.marketplaceAccountId);
  const organizationId = firstValue(query.organizationId);
  const moduleKey = firstValue(query.serviceModule);
  const notice = NOTICE_MESSAGES[firstValue(query.notice) ?? ""];
  const user = await requireSessionUser();
  if (!user.workspace_id) redirect("/");
  if (user.workspace_id !== workspaceId || !marketplaceAccountId || !isMarketplaceServiceModuleKey(moduleKey)) notFound();

  const marketplaceAccounts = await listMarketplaceWriteAccounts(user.id);
  const organization = marketplaceAccounts.find((entry) => entry.marketplaceAccountId === marketplaceAccountId);
  if (!organization) notFound();

  let item: Awaited<ReturnType<typeof getMarketplaceFactoryCatalogItem>> = null;
  try {
    item = await getMarketplaceFactoryCatalogItem(user.id, marketplaceAccountId, catalogItemId, moduleKey);
  } catch (error) {
    if (error instanceof MarketplaceError) notFound();
    throw error;
  }
  if (!item) notFound();

  const basePath = `/workspace/${encodeURIComponent(workspaceId)}/marketplace/factory-catalog/${encodeURIComponent(item.id)}`;
  const photoUrl = item.photo_content_type
    ? `${basePath}/photo?marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}&serviceModule=${encodeURIComponent(moduleKey)}`
    : null;
  const backHref = `/workspace/${encodeURIComponent(workspaceId)}/marketplace?tab=${organizationId ? "profile" : "my-listings"}&mode=order&marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}&serviceModule=${encodeURIComponent(moduleKey)}${organizationId ? `&organizationId=${encodeURIComponent(organizationId)}` : ""}`;

  return (
    <Page className="max-w-5xl">
      <Section className="space-y-6">
        <header className="erp-page-header">
          <div className="space-y-2">
            <p className="erp-eyebrow">Marketplace / Factory Catalog</p>
            <Badge>{item.gender}</Badge>
            <h1 className="erp-page-heading">{item.style_name}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={backHref}>
              <Button variant="secondary">Back to Factory Catalog</Button>
            </Link>
            <Link href={`${basePath}/edit?marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}&serviceModule=${encodeURIComponent(moduleKey)}${organizationId ? `&organizationId=${encodeURIComponent(organizationId)}` : ""}`}>
              <Button>Edit</Button>
            </Link>
          </div>
        </header>

        {notice ? (
          <Card role="status" className="py-4">
            <p className="text-sm font-medium">{notice}</p>
          </Card>
        ) : null}

        <Card className="grid gap-6 md:grid-cols-2">
          <MarketplaceFactoryCatalogPhoto src={photoUrl} alt={item.style_name} />
          <dl className="grid content-start gap-5">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Category</dt>
              <dd className="mt-1 text-sm font-medium">{item.category}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Subcategory</dt>
              <dd className="mt-1 text-sm font-medium">{item.subcategory}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Gender</dt>
              <dd className="mt-1 text-sm font-medium">{item.gender}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Organization</dt>
              <dd className="mt-1 text-sm font-medium">{organization.displayName}</dd>
            </div>
          </dl>
        </Card>

        <Card className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold">Delete catalog item</h2>
            <p className="mt-1 text-sm text-[var(--erp-muted)]">
              This permanently removes this item from your Factory Catalog.
            </p>
          </div>
          <MarketplaceFactoryCatalogDeleteForm
            workspaceId={workspaceId}
            marketplaceAccountId={marketplaceAccountId}
            moduleKey={moduleKey}
            itemId={item.id}
          />
        </Card>
      </Section>
    </Page>
  );
}
