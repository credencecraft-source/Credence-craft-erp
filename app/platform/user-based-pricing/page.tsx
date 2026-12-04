import { redirect } from "next/navigation";
import { requirePlatformConfigurationPageAccess } from "@/lib/auth/platform-session-manager";

export default async function UserBasedPricingRedirect() {
  await requirePlatformConfigurationPageAccess();
  redirect("/platform/plan/workspace/user%20pricing");
}
