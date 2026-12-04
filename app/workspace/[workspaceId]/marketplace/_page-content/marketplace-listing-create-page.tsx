import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import Button from "@/components/ui/Button";
import Page from "@/components/ui/Page";
import Section from "@/components/ui/Section";
import { requireSessionUser } from "@/lib/auth/session-manager";
import {
  listMarketplaceServiceModules,
  listMarketplaceWriteAccounts,
} from "@/lib/services/marketplace/marketplace-service";
import MarketplaceListingForm from "../_components/marketplace-listing-form";

export default async function MarketplaceListingCreatePage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string }>;
  searchParams?: Promise<{
    mode?: string | string[];
    marketplaceAccountId?: string | string[];
    serviceModule?: string | string[];
  }>;
}) {
  const { workspaceId } = await params;
  const query = (await searchParams) ?? {};
  const modeValue = Array.isArray(query.mode) ? query.mode[0] : query.mode;
  const requestedMarketplaceAccountId = Array.isArray(query.marketplaceAccountId)
    ? query.marketplaceAccountId[0]
    : query.marketplaceAccountId;
  const requestedModuleKey = Array.isArray(query.serviceModule)
    ? query.serviceModule[0]
    : query.serviceModule;
  const mode = modeValue === "order" ? "order" : "factory";
  const user = await requireSessionUser();
  if (!user.workspace_id) redirect("/");
  if (user.workspace_id !== workspaceId) notFound();

  const availableOrganizations = await listMarketplaceWriteAccounts(user.id);
  const selectedMarketplaceAccount = requestedMarketplaceAccountId
    ? availableOrganizations.find((organization) => organization.marketplaceAccountId === requestedMarketplaceAccountId)
    : availableOrganizations[0];
  const activeModules = selectedMarketplaceAccount
    ? (await listMarketplaceServiceModules(user.id, selectedMarketplaceAccount.marketplaceAccountId))
      .filter((module) => module.isEnabled)
    : [];
  const selectedModule = activeModules.find((module) =>
    module.key === requestedModuleKey && module.mode === mode);
  if (selectedMarketplaceAccount && !selectedModule) notFound();
  const marketplacePath = `/workspace/${encodeURIComponent(workspaceId)}/marketplace?tab=my-listings&mode=${mode}${selectedMarketplaceAccount ? `&marketplaceAccountId=${encodeURIComponent(selectedMarketplaceAccount.marketplaceAccountId)}` : ""}${selectedModule ? `&serviceModule=${encodeURIComponent(selectedModule.key)}` : ""}`;

  return (
    <Page className="max-w-5xl">
      <Section className="space-y-6">
        <header className="erp-page-header">
          <div>
            <p className="erp-eyebrow">Marketplace</p>
            <h1 className="erp-page-heading">{mode === "factory" ? "Create order" : "Add factory capacity"}</h1>
            <p className="mt-2 text-sm text-[var(--erp-muted)]">
              {mode === "factory"
                ? "Create an order for factories to review and accept."
                : "Publish your available factory capacity for a specific month."}
            </p>
          </div>
          <Link href={marketplacePath}>
            <Button variant="secondary">Back to Marketplace</Button>
          </Link>
        </header>

        {selectedMarketplaceAccount && selectedModule ? (
          <MarketplaceListingForm
            workspaceId={workspaceId}
            marketplaceAccounts={[selectedMarketplaceAccount]}
            moduleKey={selectedModule.key}
            mode={mode}
          />
        ) : availableOrganizations.length > 0 ? (
          <div role="alert" className="rounded-2xl border border-[var(--erp-border)] bg-[var(--erp-surface)] p-6">
            <h2 className="text-lg font-semibold text-[var(--erp-text)]">Marketplace organization unavailable</h2>
            <p className="mt-2 text-sm text-[var(--erp-muted)]">
              Select an active, approved organization with Marketplace permission before publishing.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--erp-border)] bg-[var(--erp-surface)] p-6">
            <h2 className="text-lg font-semibold text-[var(--erp-text)]">Marketplace publishing unavailable</h2>
            <p className="mt-2 text-sm text-[var(--erp-muted)]">
              Publishing requires an active, verified organization and the Marketplace permission.
            </p>
          </div>
        )}
      </Section>
    </Page>
  );
}
