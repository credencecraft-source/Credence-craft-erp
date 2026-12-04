import { Buffer } from "node:buffer";
import { NextResponse } from "next/server";

import { requireSessionUser } from "@/lib/auth/session-manager";
import {
  getMarketplaceFactoryCatalogPhoto,
  MarketplaceError,
} from "@/lib/services/marketplace/marketplace-service";
import { isMarketplaceServiceModuleKey } from "@/lib/services/marketplace/marketplace-service-module-catalog";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ workspaceId: string; catalogItemId: string }> },
) {
  const { workspaceId, catalogItemId } = await params;
  const user = await requireSessionUser();
  if (!user.workspace_id || user.workspace_id !== workspaceId) {
    return new Response(null, { status: 404 });
  }

  const marketplaceAccountId = new URL(request.url).searchParams.get("marketplaceAccountId");
  const moduleKey = new URL(request.url).searchParams.get("serviceModule");
  if (!marketplaceAccountId || !isMarketplaceServiceModuleKey(moduleKey)) {
    return new Response(null, { status: 404 });
  }

  let photo: Awaited<ReturnType<typeof getMarketplaceFactoryCatalogPhoto>> = null;
  try {
    photo = await getMarketplaceFactoryCatalogPhoto(user.id, marketplaceAccountId, catalogItemId, moduleKey);
  } catch (error) {
    if (error instanceof MarketplaceError) return new Response(null, { status: 404 });
    throw error;
  }
  if (!photo) return new Response(null, { status: 404 });
  if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(photo.contentType)) {
    return new Response(null, { status: 404 });
  }

  return new NextResponse(Buffer.from(photo.bytes), {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Length": String(photo.bytes.byteLength),
      "Content-Type": photo.contentType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
