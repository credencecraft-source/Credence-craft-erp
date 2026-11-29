import { redirect } from "next/navigation";

export default async function LegacyFactoryProductionWipERPPage({
  params,
}: {
  params: Promise<{ workspaceId: string; organizationId: string }>;
}) {
  const { workspaceId, organizationId } = await params;
  redirect(`/workspace/${workspaceId}/organizations/${organizationId}/factory-management/production/shop-floor`);
}
