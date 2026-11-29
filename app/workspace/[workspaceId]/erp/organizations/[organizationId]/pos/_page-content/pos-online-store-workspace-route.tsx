import { redirect } from "next/navigation";

export default async function PosOnlineStoreERPRoute({
  params,
}: {
  params: Promise<{ workspaceId: string; organizationId: string }>;
}) {
  const { workspaceId, organizationId } = await params;
  redirect(`/workspace/${encodeURIComponent(workspaceId)}/organizations/${encodeURIComponent(organizationId)}/online/online-store/manage`);
}
