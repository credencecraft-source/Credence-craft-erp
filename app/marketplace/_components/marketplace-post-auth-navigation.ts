import { safePostAuthRedirect } from "@/lib/auth/safe-post-auth-redirect";

const WORKSPACE_FALLBACK = "/workspace";

export function getMarketplacePostAuthDestination(
  redirectTo: string | null | undefined,
) {
  const safeRedirect = safePostAuthRedirect(redirectTo ?? null, WORKSPACE_FALLBACK);
  const workspaceRoute = /^\/workspace\/([^/?#]+)\/(?:home|erp\/organizations\/create)$/.exec(
    safeRedirect,
  );

  if (!workspaceRoute) return WORKSPACE_FALLBACK;

  return `/workspace/${encodeURIComponent(workspaceRoute[1])}/marketplace?tab=dashboard&mode=factory`;
}
