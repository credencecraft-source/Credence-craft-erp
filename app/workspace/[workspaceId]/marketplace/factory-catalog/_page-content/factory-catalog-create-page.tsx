import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Page from "@/components/ui/Page";
import Section from "@/components/ui/Section";
import { requireSessionUser } from "@/lib/auth/session-manager";
import { listMarketplaceWriteAccounts } from "@/lib/services/marketplace/marketplace-service";
import MarketplaceFactoryCatalogForm from "../../_components/marketplace-factory-catalog-form";

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function MarketplaceFactoryCatalogCreatePage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string }>;
  searchParams?: Promise<{ marketplaceAccountId?: string | string[]; organizationId?: string | string[] }>;
}) {
  const { workspaceId } = await params;
  const query = (await searchParams) ?? {};
  const requestedMarketplaceAccountId = firstValue(query.marketplaceAccountId);
  const organizationId = firstValue(query.organizationId);
  const user = await requireSessionUser();
  if (!user.workspace_id) redirect("/");
  if (user.workspace_id !== workspaceId) notFound();

  const marketplaceAccounts = await listMarketplaceWriteAccounts(user.id);
  const organization = requestedMarketplaceAccountId
    ? marketplaceAccounts.find((entry) => entry.marketplaceAccountId === requestedMarketplaceAccountId)
    : marketplaceAccounts[0];
  if (requestedMarketplaceAccountId && !organization) notFound();
  const marketplacePath = `/workspace/${encodeURIComponent(workspaceId)}/marketplace?tab=${organizationId ? "profile" : "my-listings"}&mode=order${organization ? `&marketplaceAccountId=${encodeURIComponent(organization.marketplaceAccountId)}` : ""}${organizationId ? `&organizationId=${encodeURIComponent(organizationId)}` : ""}`;

  return (
    <Page className="max-w-5xl">
      <Section className="space-y-6">
        <header className="erp-page-header">
          <div>
            <p className="erp-eyebrow">Marketplace / Factory Catalog</p>
            <h1 className="erp-page-heading">Add catalog item</h1>
            <p className="mt-2 text-sm text-[var(--erp-muted)]">
              Showcase a product or style your factory can produce.
            </p>
          </div>
          <Link href={marketplacePath}>
            <Button variant="secondary">Back to Factory Catalog</Button>
          </Link>
        </header>

        {organization ? (
          <MarketplaceFactoryCatalogForm
            workspaceId={workspaceId}
            organizationId={organizationId}
            marketplaceAccountId={organization.marketplaceAccountId}
            displayName={organization.displayName}
            mode="create"
          />
        ) : (
          <Card role="status">
            <h2 className="text-sm font-semibold">Factory Catalog unavailable</h2>
            <p className="mt-2 text-sm text-[var(--erp-muted)]">
              Add a catalog item from an active, approved organization with Marketplace permission.
            </p>
          </Card>
        )}
      </Section>
    </Page>
  );
}
