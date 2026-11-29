import { notFound } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session-manager";
import {
  getPublicMarketplaceFactoryProfile,
  listMarketplaceWriteAccounts,
} from "@/lib/services/marketplace/marketplace-service";
import FactoryProfilePage from "../../_components/factory-profile-page";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PublicFactoryProfileRoute({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const [routeParams, routeSearchParams] = await Promise.all([params, searchParams]);
  const { id } = routeParams;
  const query: SearchParams = routeSearchParams ?? {};
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) notFound();

  const [profile, user] = await Promise.all([
    getPublicMarketplaceFactoryProfile(id),
    getSessionUser(),
  ]);
  if (!profile) notFound();

  const accounts = user ? await listMarketplaceWriteAccounts(user.id) : [];
  const setupHref = user?.workspace_id
    ? `/workspace/${encodeURIComponent(user.workspace_id)}/home`
    : "/login";

  return (
    <FactoryProfilePage
      profile={profile}
      authenticated={Boolean(user)}
      accounts={accounts}
      setupHref={setupHref}
      resumeInquiry={firstValue(query.resumeInquiry) === "1"}
    />
  );
}
