import { getSessionUser } from "@/lib/auth/session-manager";
import { getPublicMarketplaceFeed } from "@/lib/services/marketplace/marketplace-service";
import PublicMarketplace from "./_components/public-marketplace";
import type { MarketplaceMode, PublicMarketplaceRecord } from "./_components/marketplace-types";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function listingRecord(
  record: Awaited<ReturnType<typeof getPublicMarketplaceFeed>>["factories"][number]
  | Awaited<ReturnType<typeof getPublicMarketplaceFeed>>["brandListings"][number],
): PublicMarketplaceRecord {
  return { ...record, targetType: "LISTING" };
}

export default async function PublicMarketplacePage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const query = (await searchParams) ?? {};
  const [feed, user] = await Promise.all([getPublicMarketplaceFeed(), getSessionUser()]);
  const factoryRecords = feed.factories.map(listingRecord);
  const orderRecords: PublicMarketplaceRecord[] = [
    ...feed.brandListings.map(listingRecord),
    ...feed.requirements.map((requirement) => ({ ...requirement, targetType: "REQUIREMENT" as const })),
  ];
  const modeQuery = firstValue(query.mode);
  const initialMode: MarketplaceMode = modeQuery === "order" || modeQuery === "brands"
    ? modeQuery
    : "factory";

  return (
    <PublicMarketplace
      factoryRecords={factoryRecords}
      orderRecords={orderRecords}
      brandProfiles={feed.brands}
      authenticated={Boolean(user)}
      workspaceId={user?.workspace_id}
      initialMode={initialMode}
    />
  );
}
