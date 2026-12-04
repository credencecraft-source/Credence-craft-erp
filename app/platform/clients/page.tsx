import { redirect } from "next/navigation";

import { requirePlatformSessionAdmin } from "@/lib/auth/platform-session-manager";
import { getPlatformFallbackRoute } from "@/lib/auth/platform-navigation-access";

export default async function LegacyClientsPage() {
  const admin = await requirePlatformSessionAdmin();
  redirect(getPlatformFallbackRoute(admin));
}
