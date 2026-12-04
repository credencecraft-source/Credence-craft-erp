import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import Button from "@/components/ui/Button";
import Page from "@/components/ui/Page";
import Section from "@/components/ui/Section";
import { requireSessionUser } from "@/lib/auth/session-manager";
import {
  getMarketplaceFactoryCatalogItem,
  listMarketplaceWriteAccounts,
  MarketplaceError,
} from "@/lib/services/marketplace/marketplace-service";
import { isMarketplaceServiceModuleKey } from "@/lib/services/marketplace/marketplace-service-module-catalog";
import MarketplaceFactoryCatalogForm from "../../_components/marketplace-factory-catalog-form";

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function MarketplaceFactoryCatalogEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string; catalogItemId: string }>;
  searchParams?: Promise<{
    marketplaceAccountId?: string | string[];
    organizationId?: string | string[];
    serviceModule?: string | string[];
  }>;
}) {
  const { workspaceId, catalogItemId } = await params;
  const query = (await searchParams) ?? {};
  const marketplaceAccountId = firstValue(query.marketplaceAccountId);
  const organizationId = firstValue(query.organizationId);
  const moduleKey = firstValue(query.serviceModule);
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

  const detailPath = `/workspace/${encodeURIComponent(workspaceId)}/marketplace/factory-catalog/${encodeURIComponent(item.id)}?marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}&serviceModule=${encodeURIComponent(moduleKey)}${organizationId ? `&organizationId=${encodeURIComponent(organizationId)}` : ""}`;
  const photoUrl = item.photo_content_type
    ? `/workspace/${encodeURIComponent(workspaceId)}/marketplace/factory-catalog/${encodeURIComponent(item.id)}/photo?marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}&serviceModule=${encodeURIComponent(moduleKey)}`
    : null;

  return (
    <Page className="max-w-5xl">
      <Section className="space-y-6">
        <header className="erp-page-header">
          <div>
            <p className="erp-eyebrow">Marketplace / Factory Catalog</p>
            <h1 className="erp-page-heading">Edit {item.style_name}</h1>
          </div>
          <Link href={detailPath}>
            <Button variant="secondary">Cancel</Button>
          </Link>
        </header>
        <MarketplaceFactoryCatalogForm
          workspaceId={workspaceId}
          organizationId={organizationId}
          marketplaceAccountId={marketplaceAccountId}
          moduleKey={moduleKey}
          displayName={organization.displayName}
          mode="edit"
          item={{
            id: item.id,
            category: item.category,
            subcategory: item.subcategory,
            gender: item.gender,
            styleName: item.style_name,
            photoUrl,
            hasPhoto: Boolean(item.photo_content_type),
          }}
        />
      </Section>
    </Page>
  );
}
