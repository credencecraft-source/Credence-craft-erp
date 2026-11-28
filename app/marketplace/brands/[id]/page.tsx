import { notFound } from "next/navigation";

import { getPublicMarketplaceBrandProfile } from "@/lib/services/marketplace/marketplace-service";
import MarketplaceBrandProfilePage from "../../_components/marketplace-brand-profile-page";

export default async function PublicMarketplaceBrandRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) notFound();

  const profile = await getPublicMarketplaceBrandProfile(id);
  if (!profile) notFound();

  return <MarketplaceBrandProfilePage profile={profile} />;
}
