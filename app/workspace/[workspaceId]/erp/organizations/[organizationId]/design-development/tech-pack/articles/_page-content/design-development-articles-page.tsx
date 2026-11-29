import MasterDataEditorPage from "@/app/workspace/[workspaceId]/erp/organizations/[organizationId]/settings/master-data/[moduleKey]/master-data-editor-page";

export default function DesignDevelopmentArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string; organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return MasterDataEditorPage({
    params: params.then(({ workspaceId, organizationId }) => ({ workspaceId, organizationId, moduleKey: "article" })),
    searchParams,
  });
}