import { beforeEach, describe, expect, it, vi } from "vitest";

const { redirectMock, requirePlatformSessionAdminMock } = vi.hoisted(() => ({
  redirectMock: vi.fn(),
  requirePlatformSessionAdminMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("@/lib/auth/platform-session-manager", () => ({
  requirePlatformSessionAdmin: requirePlatformSessionAdminMock,
}));

import PlatformSettingsLayout from "./layout";

describe("PlatformSettingsLayout", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    redirectMock.mockImplementation((path: string) => {
      throw new Error(`REDIRECT:${path}`);
    });
  });

  it.each([
    { teamRole: "CMO", path: "/platform/organisations" },
    { teamRole: "CTO", path: "/platform/support-tickets" },
    { teamRole: "SALES_MANAGER", path: "/platform/leads" },
  ] as const)("redirects $teamRole views to an available module", async ({ teamRole, path }) => {
    requirePlatformSessionAdminMock.mockResolvedValue({ team_role: teamRole });

    await expect(PlatformSettingsLayout({ children: "Settings" })).rejects.toThrow(
      `REDIRECT:${path}`,
    );
  });

  it("renders settings for platform admins without a team role", async () => {
    requirePlatformSessionAdminMock.mockResolvedValue({ team_role: null });

    await expect(PlatformSettingsLayout({ children: "Settings" })).resolves.toBe("Settings");
    expect(redirectMock).not.toHaveBeenCalled();
  });
});
