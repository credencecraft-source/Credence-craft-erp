import { notFound } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session-manager";
import {
  getPublicMarketplaceFactoryProfile,
} from "@/lib/services/marketplace/marketplace-service";
import FactoryProfilePage from "../../_components/factory-profile-page";
import {
  createMarketplaceFactorySlug,
  getMarketplaceFactoryIdFromSlug,
} from "../../_components/marketplace-types";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PublicFactorySlugProfileRoute({
  params,
  searchParams,
}: {
  params: Promise<{ factorySlug: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const [routeParams, query, user] = await Promise.all([
    params,
    searchParams ?? Promise.resolve<SearchParams>({}),
    getSessionUser(),
  ]);
  const id = getMarketplaceFactoryIdFromSlug(routeParams.factorySlug);
  if (!id) notFound();

  const profile = await getPublicMarketplaceFactoryProfile(id);
  if (!profile || createMarketplaceFactorySlug(profile.account.displayName, profile.id) !== routeParams.factorySlug) {
    notFound();
  }

  const capacityMonth = firstValue(query.capacityMonth);

  return (
    <FactoryProfilePage
      profile={profile}
      authenticated={Boolean(user)}
      accounts={[]}
      setupHref={user?.workspace_id
        ? `/workspace/${encodeURIComponent(user.workspace_id)}/home`
        : "/login"}
      resumeInquiry={firstValue(query.resumeInquiry) === "1"}
      resumeCapacityMonth={capacityMonth && /^\d{4}-(0[1-9]|1[0-2])$/.test(capacityMonth) ? capacityMonth : null}
    />
  );
}
