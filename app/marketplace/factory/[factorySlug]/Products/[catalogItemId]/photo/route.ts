import { Buffer } from "node:buffer";
import { NextResponse } from "next/server";

import { getPublicMarketplaceFactoryCatalogPhoto } from "@/lib/services/marketplace/marketplace-service";
import { getMarketplaceFactoryIdFromSlug } from "../../../../../_components/marketplace-types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ factorySlug: string; catalogItemId: string }> },
) {
  const { factorySlug, catalogItemId } = await params;
  const factoryListingId = getMarketplaceFactoryIdFromSlug(factorySlug);
  if (!factoryListingId || !/^[A-Za-z0-9_-]{1,80}$/.test(catalogItemId)) {
    return new Response(null, { status: 404 });
  }

  const photo = await getPublicMarketplaceFactoryCatalogPhoto(factoryListingId, catalogItemId);
  if (!photo) return new Response(null, { status: 404 });

  return new NextResponse(Buffer.from(photo.bytes), {
    headers: {
      "Cache-Control": "public, max-age=300",
      "Content-Length": String(photo.bytes.byteLength),
      "Content-Type": photo.contentType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
