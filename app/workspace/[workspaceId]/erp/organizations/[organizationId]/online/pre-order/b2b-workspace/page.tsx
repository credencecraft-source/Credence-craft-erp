export default async function OnlineB2BERPPage({
  params: _params,
}: {
  params: Promise<{ workspaceId: string; organizationId: string }>;
}) {
  await _params;
  return null;
}