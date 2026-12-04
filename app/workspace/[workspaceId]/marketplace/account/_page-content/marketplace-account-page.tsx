import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import Card from "@/components/ui/Card";
import Page from "@/components/ui/Page";
import { requireSessionUser } from "@/lib/auth/session-manager";
import {
  listMarketplaceServiceModules,
  listMarketplaceWriteAccounts,
} from "@/lib/services/marketplace/marketplace-service";
import { isMarketplaceServiceModuleKey } from "@/lib/services/marketplace/marketplace-service-module-catalog";

import MarketplaceServiceModuleActivator from "../_components/marketplace-service-module-activator";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function AccountField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-[var(--erp-muted)]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-[var(--erp-text)]">{value}</dd>
    </div>
  );
}

export default async function MarketplaceAccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const { workspaceId } = await params;
  const query = (await searchParams) ?? {};
  const user = await requireSessionUser();

  if (!user.workspace_id) redirect("/");
  if (user.workspace_id !== workspaceId) notFound();

  const requestedAccountId = firstValue(query.marketplaceAccountId);
  const marketplaceAccounts = await listMarketplaceWriteAccounts(user.id);
  const selectedMarketplaceAccount = requestedAccountId
    ? marketplaceAccounts.find((account) => account.marketplaceAccountId === requestedAccountId)
    : marketplaceAccounts[0];
  if (requestedAccountId && !selectedMarketplaceAccount) notFound();
  const moduleStates = selectedMarketplaceAccount
    ? await listMarketplaceServiceModules(user.id, selectedMarketplaceAccount.marketplaceAccountId)
    : [];
  const enabledModuleKeys = moduleStates
    .filter((module) => module.isEnabled)
    .map((module) => module.key);
  const displayName = user.full_name || user.profile_name || user.email || "Marketplace account";

  const returnQuery = new URLSearchParams();
  const mode = firstValue(query.mode);
  if (mode === "factory" || mode === "order") returnQuery.set("mode", mode);

  const tab = firstValue(query.tab);
  if (tab && ["dashboard", "discover", "styles", "my-styles", "my-listings", "orders", "acceptances", "po", "purchase-orders", "profile"].includes(tab)) {
    returnQuery.set("tab", tab);
  }

  const serviceModule = firstValue(query.serviceModule);
  if (isMarketplaceServiceModuleKey(serviceModule)) returnQuery.set("serviceModule", serviceModule);

  const organizationId = firstValue(query.organizationId);
  if (organizationId) returnQuery.set("organizationId", organizationId);
  if (selectedMarketplaceAccount) {
    returnQuery.set("marketplaceAccountId", selectedMarketplaceAccount.marketplaceAccountId);
  }

  const returnQueryString = returnQuery.toString();
  const returnHref = `/workspace/${encodeURIComponent(workspaceId)}/marketplace${returnQueryString ? `?${returnQueryString}` : ""}`;
  const workspaceHomeHref = `/workspace/${encodeURIComponent(workspaceId)}/home`;

  return (
    <Page className="space-y-6">
      <header className="space-y-4">
        <Link
          href={returnHref}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--erp-brand)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--erp-brand)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Marketplace
        </Link>
        <div>
          <p className="erp-eyebrow">Marketplace</p>
          <h1 className="erp-page-heading">Account</h1>
          <p className="erp-page-subheading">Your signed-in profile and workspace details.</p>
        </div>
      </header>

      <Card className="space-y-5 p-6">
        <h2 className="text-lg font-semibold">Signed-in account</h2>
        <dl className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AccountField label="Name" value={displayName} />
          <AccountField label="Email" value={user.email || "Not available"} />
          <AccountField label="Active workspace" value={workspaceId} />
        </dl>
        <Link
          href={workspaceHomeHref}
          className="inline-flex text-sm font-semibold text-[var(--erp-brand)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--erp-brand)]"
        >
          Return to workspace
        </Link>
      </Card>

      <MarketplaceServiceModuleActivator
        workspaceId={workspaceId}
        marketplaceAccountId={selectedMarketplaceAccount?.marketplaceAccountId ?? null}
        enabledModuleKeys={enabledModuleKeys}
      />

      <Link
        href="/sign-in"
        className="inline-flex text-sm text-[var(--erp-muted)] hover:text-[var(--erp-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--erp-brand)]"
      >
        Authentication options
      </Link>
    </Page>
  );
}
