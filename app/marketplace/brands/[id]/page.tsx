import { notFound } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session-manager";
import { getPublicMarketplaceBrandProfile } from "@/lib/services/marketplace/marketplace-service";
import { getMarketplacePostAuthDestination } from "../../_components/marketplace-post-auth-navigation";
import MarketplaceBrandProfilePage from "../../_components/marketplace-brand-profile-page";

export default async function PublicMarketplaceBrandRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) notFound();

  const [profile, user] = await Promise.all([
    getPublicMarketplaceBrandProfile(id),
    getSessionUser(),
  ]);
  if (!profile) notFound();

  return (
    <MarketplaceBrandProfilePage
      profile={profile}
      dashboardHref={user?.workspace_id
        ? getMarketplacePostAuthDestination(`/workspace/${user.workspace_id}/home`)
        : null}
    />
  );
}
