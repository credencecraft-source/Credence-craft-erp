import { redirect } from "next/navigation";

import { requirePlatformSessionAdmin } from "@/lib/auth/platform-session-manager";
import { getPlatformFallbackRoute } from "@/lib/auth/platform-navigation-access";
import PlatformOrganisationsPage from "./_page-content/platform-organisations-page";

export default async function PlatformOrganisationsRoute() {
  const admin = await requirePlatformSessionAdmin();
  if (
    admin.role !== "SUPER_ADMIN"
    && admin.team_role !== "CMO"
  ) {
    redirect(getPlatformFallbackRoute(admin));
  }

  return <PlatformOrganisationsPage />;
}