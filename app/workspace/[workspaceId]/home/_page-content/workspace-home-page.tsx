import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LogOut, Settings2 } from "lucide-react";

import Button from "@/components/ui/Button";
import Page from "@/components/ui/Page";
import Section from "@/components/ui/Section";
import { logoutSession, requireSessionUser } from "@/lib/auth/session-manager";
import { WorkspaceInvitationBell } from "../_components/workspace-invitation-bell";
import WorkspaceModuleSelector from "../_components/workspace-module-selector";

export default async function WorkspaceHomePage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  const user = await requireSessionUser();

  if (!user.workspace_id) {
    redirect("/");
  }

  if (user.workspace_id !== workspaceId) {
    notFound();
  }

  async function logoutAction() {
    "use server";
    await logoutSession();
    redirect("/");
  }

  return (
    <Page className="max-w-7xl">
      <Section className="space-y-8">
        <header className="flex flex-col gap-6 border-b border-[var(--erp-border)] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="erp-eyebrow">Workspace</p>
            <h1 className="erp-page-heading">
              Good to see you, {user.full_name.split(" ")[0]}.
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <WorkspaceInvitationBell />
            <Link href={`/workspace/${workspaceId}/configuration`}>
              <Button variant="secondary">
                <Settings2 className="h-4 w-4" aria-hidden="true" />
                Settings
              </Button>
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="ghost" aria-label="Log out">
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </div>
        </header>

        <WorkspaceModuleSelector workspaceId={workspaceId} />
      </Section>
    </Page>
  );
}
