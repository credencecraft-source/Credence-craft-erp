import { notFound } from "next/navigation";

import {
  getPublicMarketplaceFactoryCatalogPage,
} from "@/lib/services/marketplace/marketplace-service";
import FactoryProductCatalogPage from "../../../../_components/factory-product-catalog-page";
import {
  createMarketplaceFactorySlug,
  getMarketplaceFactoryIdFromSlug,
} from "../../../../_components/marketplace-types";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PublicFactoryProductCatalogRoute({
  params,
  searchParams,
}: {
  params: Promise<{ factorySlug: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const [routeParams, query] = await Promise.all([
    params,
    searchParams ?? Promise.resolve<SearchParams>({}),
  ]);
  const factoryId = getMarketplaceFactoryIdFromSlug(routeParams.factorySlug);
  if (!factoryId) notFound();

  const cursor = firstValue(query.cursor);
  if (cursor && !/^[A-Za-z0-9_-]{1,80}$/.test(cursor)) {
    notFound();
  }

  const catalogPage = await getPublicMarketplaceFactoryCatalogPage(factoryId, cursor);
  if (
    !catalogPage
    || createMarketplaceFactorySlug(catalogPage.factoryName, factoryId) !== routeParams.factorySlug
  ) {
    notFound();
  }

  return (
    <FactoryProductCatalogPage
      factorySlug={routeParams.factorySlug}
      products={catalogPage.items}
      hasMore={catalogPage.hasMore}
      nextCursor={catalogPage.nextCursor}
      cursor={cursor ?? null}
    />
  );
}
