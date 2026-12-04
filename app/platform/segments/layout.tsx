import type { ReactNode } from "react";
import { requirePlatformConfigurationPageAccess } from "@/lib/auth/platform-session-manager";

export default async function PlatformSegmentsLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requirePlatformConfigurationPageAccess();
  return children;
}
