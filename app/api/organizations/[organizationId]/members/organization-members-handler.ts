import { NextResponse } from "next/server";

import { requireSessionUser } from "@/lib/auth/session-manager";
import { listOrganizationMembers } from "@/lib/services/organizations/organization-service";
import { createOrganizationInvitation } from "@/lib/services/organizations/organization-invitation-service";

export async function GET(_request: Request, context: { params: Promise<{ organizationId: string }> }) {
  const user = await requireSessionUser();
  const { organizationId } = await context.params;
  const members = await listOrganizationMembers(organizationId, user.id);

  if (!members) {
    return NextResponse.json({ error: "Organization not found or access denied." }, { status: 404 });
  }

  return NextResponse.json({ members });
}

export async function POST(request: Request, context: { params: Promise<{ organizationId: string }> }) {
  try {
    const user = await requireSessionUser();
    const { organizationId } = await context.params;
    const body = await request.json();
    const workspaceUserId = typeof body.workspaceUserId === "string" ? body.workspaceUserId : (typeof body.userId === "string" ? body.userId : "");
    const role = body.role;

    if (!workspaceUserId || typeof role !== "string") {
      return NextResponse.json({ error: "A valid workspace user ID and organization role are required." }, { status: 400 });
    }

    const { invitation, inviteeWorkspaceId } = await createOrganizationInvitation({ organizationId, inviteeUserId: workspaceUserId, role, invitedByUserId: user.id });
    return NextResponse.json({ invitation, inviteUrl: `${new URL(request.url).origin}/workspace/${inviteeWorkspaceId}/erp/invitations/${invitation.token}` }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to add organization member.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}