import { redirect } from "next/navigation";

export default async function OrdersRedirectPage({
  params,
}: {
  params: Promise<{
    workspaceId: string;
    organizationId: string;
  }>;
}) {
  const { workspaceId, organizationId } = await params;

  redirect(
    `/workspace/${workspaceId}/organizations/${organizationId}/order-management/merchandising/order`
  );
}
