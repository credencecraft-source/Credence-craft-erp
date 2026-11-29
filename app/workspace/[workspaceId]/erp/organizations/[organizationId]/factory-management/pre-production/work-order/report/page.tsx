import { redirect } from "next/navigation";

export default async function LegacyWorkOrderReportPage({
	params,
}: {
	params: Promise<{ workspaceId: string; organizationId: string }>;
}) {
	const { workspaceId, organizationId } = await params;
	redirect(`/workspace/${workspaceId}/organizations/${organizationId}/factory-management/pre-production/work-order/workspace/work-orders`);
}