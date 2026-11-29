import { redirect } from "next/navigation";

export default async function LegacyArticlesRoute({
	params,
}: {
	params: Promise<{ workspaceId: string; organizationId: string }>;
}) {
	const { workspaceId, organizationId } = await params;
	redirect(`/workspace/${workspaceId}/organizations/${organizationId}/design-development/tech-pack/gold-seals`);
}