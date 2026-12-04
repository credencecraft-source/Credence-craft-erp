import { redirect } from "next/navigation";

import { getPlatformSessionAdmin } from "@/lib/auth/platform-session-manager";
import { getPlatformFallbackRoute } from "@/lib/auth/platform-navigation-access";
import PlatformSupportLogin from "./_page-content/platform-support-login";

export default async function PlatformPage({
  searchParams,
}: {
  searchParams?: Promise<{ returnTo?: string }>;
}) {
  const search = await searchParams;
  const returnTo =
    search?.returnTo === "/platform/control-panel"
      ? search.returnTo
      : undefined;

  const admin = await getPlatformSessionAdmin();
  if (admin) {
    redirect(returnTo ?? getPlatformFallbackRoute(admin));
  }

  return <PlatformSupportLogin returnTo={returnTo} />;
}
