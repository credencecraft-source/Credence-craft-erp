export type PlatformNavigationTeamRole = "CMO" | "CTO" | "SALES_MANAGER" | null;

export type PlatformFallbackRoleContext = {
  actualRole: "SUPER_ADMIN" | "ADMIN";
  role: "SUPER_ADMIN" | "ADMIN";
  team_role: PlatformNavigationTeamRole;
};

export type PlatformNavigationPermission =
  keyof ReturnType<typeof getPlatformNavigationAccess>;

export function getPlatformNavigationAccess(teamRole: PlatformNavigationTeamRole) {
  return {
    canAccessConfiguration: teamRole === null,
    canAccessLeadsAndSubscriptions: teamRole === null || teamRole === "CMO",
    canAccessLeads: teamRole === null || teamRole === "CMO" || teamRole === "SALES_MANAGER",
    canManageSalesTeam: teamRole === null || teamRole === "CMO",
    canAccessWorkspace: teamRole === null,
    canAccessWorkspaceUsers: teamRole === null || teamRole === "CMO",
    canAccessSupport: teamRole === "CTO",
    canAccessOrganizations: teamRole === null || teamRole === "CMO",
    canAccessCampaigns:
      teamRole === null || teamRole === "CMO" || teamRole === "SALES_MANAGER",
    canAccessAISettings: teamRole === "CTO",
    canCreateCampaignFromLeads:
      teamRole === null || teamRole === "CMO" || teamRole === "SALES_MANAGER",
  };
}

export function getPlatformFallbackRoute(admin: PlatformFallbackRoleContext): string {
  if (admin.actualRole === "SUPER_ADMIN" && admin.role === "SUPER_ADMIN") {
    return "/platform/settings/access";
  }
  if (admin.team_role === null) return "/platform/settings/access";

  const access = getPlatformNavigationAccess(admin.team_role);
  if (access.canAccessOrganizations) return "/platform/organisations";
  if (access.canAccessSupport) return "/platform/support-tickets";
  if (access.canAccessLeads) return "/platform/leads";
  return "/platform";
}

export function hasPlatformNavigationPermission(
  admin: PlatformFallbackRoleContext,
  permission: PlatformNavigationPermission,
): boolean {
  return admin.actualRole === "SUPER_ADMIN" ||
    getPlatformNavigationAccess(admin.team_role)[permission];
}

export function shouldShowPlatformNavigationSection(
  sectionTitle: string,
  isSuperAdminView: boolean,
): boolean {
  return !isSuperAdminView || sectionTitle === "Settings";
}
