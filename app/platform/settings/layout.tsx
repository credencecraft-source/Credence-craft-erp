import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { requirePlatformSessionAdmin } from "@/lib/auth/platform-session-manager";
import { getPlatformFallbackRoute } from "@/lib/auth/platform-navigation-access";

export default async function PlatformSettingsLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await requirePlatformSessionAdmin();
  if (admin.team_role) {
    redirect(getPlatformFallbackRoute(admin));
  }
  return children;
}
