import { OrganizationInvitationStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { findUniqueMock } = vi.hoisted(() => ({
  findUniqueMock: vi.fn(),
}));

vi.mock("@/lib/database/prisma-client", () => ({
  prisma: {
    organizationInvitation: {
      findUnique: findUniqueMock,
    },
  },
}));

vi.mock("./organization-service", () => ({
  requireOrganizationAccess: vi.fn(),
  requireOrganizationPermission: vi.fn(),
}));

import { getOrganizationInvitationWorkspaceIdForUser } from "./organization-invitation-service";

describe("getOrganizationInvitationWorkspaceIdForUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the invitee workspace for a valid pending invitation", async () => {
    findUniqueMock.mockResolvedValue({
      invitee_user_id: "invitee-1",
      status: OrganizationInvitationStatus.PENDING,
      expires_at: new Date(Date.now() + 60_000),
      invitee: { workspace_id: "workspace-1" },
    });

    await expect(
      getOrganizationInvitationWorkspaceIdForUser("invitee-1", "token-1"),
    ).resolves.toBe("workspace-1");
    expect(findUniqueMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { token: "token-1" } }),
    );
  });

  it("does not resolve workspace routing for a different user or expired invitation", async () => {
    findUniqueMock.mockResolvedValue({
      invitee_user_id: "invitee-1",
      status: OrganizationInvitationStatus.PENDING,
      expires_at: new Date(Date.now() + 60_000),
      invitee: { workspace_id: "workspace-1" },
    });

    await expect(
      getOrganizationInvitationWorkspaceIdForUser("other-user", "token-1"),
    ).resolves.toBeNull();

    findUniqueMock.mockResolvedValue({
      invitee_user_id: "invitee-1",
      status: OrganizationInvitationStatus.PENDING,
      expires_at: new Date(Date.now() - 60_000),
      invitee: { workspace_id: "workspace-1" },
    });

    await expect(
      getOrganizationInvitationWorkspaceIdForUser("invitee-1", "token-1"),
    ).resolves.toBeNull();
  });
});
