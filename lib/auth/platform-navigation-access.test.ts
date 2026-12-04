import { describe, expect, it } from "vitest";

import {
  getPlatformFallbackRoute,
  getPlatformNavigationAccess,
  hasPlatformNavigationPermission,
  shouldShowPlatformNavigationSection,
} from "./platform-navigation-access";

describe("getPlatformNavigationAccess", () => {
  it.each([
    {
      teamRole: null,
      expected: {
        canAccessConfiguration: true,
        canAccessLeadsAndSubscriptions: true,
        canAccessLeads: true,
        canManageSalesTeam: true,
        canAccessWorkspace: true,
        canAccessWorkspaceUsers: true,
        canAccessSupport: false,
        canAccessOrganizations: true,
        canAccessCampaigns: true,
        canAccessAISettings: false,
        canCreateCampaignFromLeads: true,
      },
    },
    {
      teamRole: "CMO" as const,
      expected: {
        canAccessConfiguration: false,
        canAccessLeadsAndSubscriptions: true,
        canAccessLeads: true,
        canManageSalesTeam: true,
        canAccessWorkspace: false,
        canAccessWorkspaceUsers: true,
        canAccessSupport: false,
        canAccessOrganizations: true,
        canAccessCampaigns: true,
        canAccessAISettings: false,
        canCreateCampaignFromLeads: true,
      },
    },
    {
      teamRole: "CTO" as const,
      expected: {
        canAccessConfiguration: false,
        canAccessLeadsAndSubscriptions: false,
        canAccessLeads: false,
        canManageSalesTeam: false,
        canAccessWorkspace: false,
        canAccessWorkspaceUsers: false,
        canAccessSupport: true,
        canAccessOrganizations: false,
        canAccessCampaigns: false,
        canAccessAISettings: true,
        canCreateCampaignFromLeads: false,
      },
    },
  ])("returns the configured platform navigation for $teamRole", ({ teamRole, expected }) => {
    expect(getPlatformNavigationAccess(teamRole)).toEqual(expected);
  });

  describe("getPlatformFallbackRoute", () => {
    it.each([
      {
        admin: { actualRole: "ADMIN" as const, role: "ADMIN" as const, team_role: null },
        route: "/platform/settings/access",
      },
      {
        admin: { actualRole: "ADMIN" as const, role: "ADMIN" as const, team_role: "CMO" as const },
        route: "/platform/organisations",
      },
      {
        admin: { actualRole: "ADMIN" as const, role: "ADMIN" as const, team_role: "CTO" as const },
        route: "/platform/support-tickets",
      },
      {
        admin: { actualRole: "ADMIN" as const, role: "ADMIN" as const, team_role: "SALES_MANAGER" as const },
        route: "/platform/leads",
      },
      {
        admin: { actualRole: "SUPER_ADMIN" as const, role: "SUPER_ADMIN" as const, team_role: null },
        route: "/platform/settings/access",
      },
      {
        admin: { actualRole: "SUPER_ADMIN" as const, role: "ADMIN" as const, team_role: "CTO" as const },
        route: "/platform/support-tickets",
      },
    ])("returns an accessible fallback for $admin.team_role", ({ admin, route }) => {
      expect(getPlatformFallbackRoute(admin)).toBe(route);
    });
  });

  it("allows Sales Managers into Leads and Campaigns without subscriptions or team management", () => {
    expect(getPlatformNavigationAccess("SALES_MANAGER")).toEqual({
      canAccessConfiguration: false,
      canAccessLeadsAndSubscriptions: false,
      canAccessLeads: true,
      canManageSalesTeam: false,
      canAccessWorkspace: false,
      canAccessWorkspaceUsers: false,
      canAccessSupport: false,
      canAccessOrganizations: false,
      canAccessCampaigns: true,
      canAccessAISettings: false,
      canCreateCampaignFromLeads: true,
    });
  });

  it("keeps CMO workspace-user access separate from broader workspace access", () => {
    const cmo = { actualRole: "ADMIN" as const, role: "ADMIN" as const, team_role: "CMO" as const };

    expect(hasPlatformNavigationPermission(cmo, "canAccessWorkspaceUsers")).toBe(true);
    expect(hasPlatformNavigationPermission(cmo, "canAccessWorkspace")).toBe(false);
  });

  it("shows only Settings in Super Admin view", () => {
    expect(shouldShowPlatformNavigationSection("Settings", true)).toBe(true);
    expect(shouldShowPlatformNavigationSection("Admin", true)).toBe(false);
    expect(shouldShowPlatformNavigationSection("Organisations", true)).toBe(false);
  });

  it("shows the normal sections outside Super Admin view", () => {
    expect(shouldShowPlatformNavigationSection("Settings", false)).toBe(true);
    expect(shouldShowPlatformNavigationSection("Admin", false)).toBe(true);
  });
});
