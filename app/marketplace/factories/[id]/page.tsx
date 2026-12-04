import { notFound } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session-manager";
import {
  getPublicMarketplaceFactoryProfile,
} from "@/lib/services/marketplace/marketplace-service";
import FactoryProfilePage from "../../_components/factory-profile-page";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function PublicFactoryProfileRoute({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const [routeParams, query, user] = await Promise.all([
    params,
    searchParams ?? Promise.resolve<SearchParams>({}),
    getSessionUser(),
  ]);
  const { id } = routeParams;
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) notFound();

  const profile = await getPublicMarketplaceFactoryProfile(id);
  if (!profile) notFound();

  const capacityMonth = Array.isArray(query.capacityMonth) ? query.capacityMonth[0] : query.capacityMonth;
  const resumeInquiry = Array.isArray(query.resumeInquiry) ? query.resumeInquiry[0] : query.resumeInquiry;

  return (
    <FactoryProfilePage
      profile={profile}
      authenticated={Boolean(user)}
      accounts={[]}
      setupHref={user?.workspace_id
        ? `/workspace/${encodeURIComponent(user.workspace_id)}/home`
        : "/login"}
      resumeInquiry={resumeInquiry === "1"}
      resumeCapacityMonth={capacityMonth && /^\d{4}-(0[1-9]|1[0-2])$/.test(capacityMonth) ? capacityMonth : null}
    />
  );
}
