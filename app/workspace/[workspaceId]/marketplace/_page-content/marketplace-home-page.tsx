import { notFound, redirect } from "next/navigation";
import { Prisma } from "@prisma/client";

import Page from "@/components/ui/Page";
import { requireSessionUser } from "@/lib/auth/session-manager";
import {
  listMarketplaceListings,
  listMarketplacePurchaseOrders,
  listMarketplaceSalesConfirmations,
  listMarketplaceWriteAccounts,
  listMarketplaceFactoryCatalogItems,
  listMarketplaceFactoryCapacityEntries,
  getMarketplaceAccountProfile,
  getMarketplaceFactoryProfileForOrganization,
  listOwnedMarketplaceListings,
  MarketplaceError,
} from "@/lib/services/marketplace/marketplace-service";
import AdvancedMarketplaceWorkspace, {
  type MarketplaceConfirmationView,
  type MarketplaceDataErrorView,
  type MarketplaceFactoryCatalogItemView,
  type MarketplaceListingView,
  type MarketplaceAccountView,
  type MarketplaceAccountProfileView,
  type MarketplacePurchaseOrderView,
} from "../_components/advanced-marketplace-workspace";

type SearchParams = Record<string, string | string[] | undefined>;

type ListingRecord =
  | Awaited<ReturnType<typeof listMarketplaceListings>>[number]
  | Awaited<ReturnType<typeof listOwnedMarketplaceListings>>[number];

type Loaded<T> = {
  data: T | null;
  error: MarketplaceDataErrorView | null;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function safeErrorMessage(error: unknown) {
  if (error instanceof MarketplaceError) return error.message;
  if (
    error instanceof Prisma.PrismaClientKnownRequestError
    && (error.code === "P2021" || error.code === "P2022")
  ) {
    return "The Marketplace database schema is out of date. Apply the pending Marketplace migration and reload this page.";
  }
  return "Marketplace data could not be loaded. Please try again.";
}

async function loadMarketplaceData<T>(
  section: string,
  load: () => Promise<T>,
): Promise<Loaded<T>> {
  try {
    return { data: await load(), error: null };
  } catch (error) {
    return {
      data: null,
      error: { section, message: safeErrorMessage(error) },
    };
  }
}

function serializeListing(listing: ListingRecord): MarketplaceListingView {
  return {
    id: listing.id,
    marketplaceAccountId: listing.account.id,
    providerType: listing.provider_type,
    category: listing.category,
    title: listing.title,
    description: listing.description,
    specifications: "specifications" in listing ? listing.specifications : null,
    brandName: listing.brand_name,
    minimumOrderQuantity: listing.minimum_order_quantity?.toString() ?? null,
    unit: listing.unit,
    capacityMonth: listing.capacity_month,
    capacityQuantity: listing.capacity_quantity?.toString() ?? null,
    price: listing.price?.toString() ?? null,
    currency: listing.currency,
    locationCity: listing.location_city,
    locationState: listing.location_state,
    locationCountry: listing.location_country,
    status: listing.status,
    createdAt: listing.created_at.toISOString(),
    displayName: listing.account.display_name,
  };
}

function queryTab(value: string | undefined) {
  switch (value) {
    case "discover":
      return "discover";
    case "my-styles":
    case "my-listings":
      return "styles";
    case "my-order":
    case "acceptances":
      return "orders";
    case "po":
    case "purchase-orders":
      return "po";
    case "profile":
      return "profile";
    case "dashboard":
    default:
      return "dashboard";
  }
}

export default async function MarketplaceHomePage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const { workspaceId } = await params;
  const query = (await searchParams) ?? {};
  const user = await requireSessionUser();
  if (!user.workspace_id) redirect("/");
  if (user.workspace_id !== workspaceId) notFound();

  const mode = firstValue(query.mode) === "order" ? "order" : "factory";
  const requestedMarketplaceAccountId = firstValue(query.marketplaceAccountId);
  const organizationId = mode === "order" ? firstValue(query.organizationId) ?? null : null;

  const [factoryResult, brandResult, marketplaceAccountsResult, organizationProfileResult] = await Promise.all([
    loadMarketplaceData("Factory listings", () =>
      listMarketplaceListings(user.id, { providerType: "FACTORY" })),
    loadMarketplaceData("Brand orders", () =>
      listMarketplaceListings(user.id, { providerType: "BRAND" })),
    loadMarketplaceData("Marketplace accounts", () =>
      listMarketplaceWriteAccounts(user.id)),
    organizationId
      ? loadMarketplaceData("Workspace factory profile", () =>
          getMarketplaceFactoryProfileForOrganization(user.id, organizationId))
      : Promise.resolve({ data: null, error: null }),
  ]);
  const errors: MarketplaceDataErrorView[] = [
    factoryResult.error,
    brandResult.error,
    marketplaceAccountsResult.error,
    organizationProfileResult.error,
  ].filter((error): error is MarketplaceDataErrorView => error !== null);
  const marketplaceAccounts = marketplaceAccountsResult.data ?? [];
  const linkedMarketplaceAccountId = organizationProfileResult.data?.marketplaceAccountId ?? null;
  const requestedAccountMatchesOrganization = !organizationId
    || !requestedMarketplaceAccountId
    || requestedMarketplaceAccountId === linkedMarketplaceAccountId;
  const selectedMarketplaceAccount = organizationId
    ? requestedAccountMatchesOrganization && linkedMarketplaceAccountId
      ? marketplaceAccounts.find((organization) => organization.marketplaceAccountId === linkedMarketplaceAccountId)
      : undefined
    : requestedMarketplaceAccountId
      ? marketplaceAccounts.find((organization) => organization.marketplaceAccountId === requestedMarketplaceAccountId)
      : marketplaceAccounts[0];

  if (organizationId && requestedMarketplaceAccountId && !requestedAccountMatchesOrganization) {
    errors.push({
      section: "Marketplace account",
      message: "The requested Marketplace account is not linked to this Workspace organization.",
    });
  }
  if (organizationId && linkedMarketplaceAccountId && !selectedMarketplaceAccount && !marketplaceAccountsResult.error) {
    errors.push({
      section: "Marketplace account",
      message: "The linked Marketplace account is not available to your Workspace user.",
    });
  }

  if (requestedMarketplaceAccountId && !selectedMarketplaceAccount && !marketplaceAccountsResult.error) {
    errors.push({
      section: "Marketplace account",
      message: "That Marketplace account is not available for Marketplace actions.",
    });
  }

  let ownedListings: MarketplaceListingView[] = [];
  let confirmations: MarketplaceConfirmationView[] = [];
  let purchaseOrders: MarketplacePurchaseOrderView[] = [];
  let factoryCatalogItems: MarketplaceFactoryCatalogItemView[] = [];
  let factoryCapacityEntries: {
    id: string;
    capacityMonth: string;
    capacityQuantity: string;
    totalCapacity: string;
    bookedCapacity: string;
    unit: string;
    notes: string | null;
  }[] = [];
  let marketplaceAccountProfile: MarketplaceAccountProfileView | null =
    organizationProfileResult.data?.profile ?? null;

  if (selectedMarketplaceAccount) {
    const marketplaceAccountId = selectedMarketplaceAccount.marketplaceAccountId;
    const [
      ownedListingsResult,
      marketplaceAccountProfileResult,
      customerConfirmationsResult,
      capacityEntriesResult,
    ] = await Promise.all([
      loadMarketplaceData("My styles", () =>
        listOwnedMarketplaceListings(user.id, marketplaceAccountId)),
      organizationId
        ? Promise.resolve({ data: null, error: null })
        : loadMarketplaceData("Marketplace account profile", () =>
            getMarketplaceAccountProfile(user.id, marketplaceAccountId)),
      loadMarketplaceData("Customer confirmations", () =>
        listMarketplaceSalesConfirmations(user.id, marketplaceAccountId, "CUSTOMER")),
      loadMarketplaceData("Factory capacity calendar", () =>
        listMarketplaceFactoryCapacityEntries(user.id, marketplaceAccountId)),
    ]);
    const [
      supplierConfirmationsResult,
      customerPurchaseOrdersResult,
      supplierPurchaseOrdersResult,
    ] = await Promise.all([
      loadMarketplaceData("Supplier confirmations", () =>
        listMarketplaceSalesConfirmations(user.id, marketplaceAccountId, "SUPPLIER")),
      loadMarketplaceData("Customer purchase orders", () =>
        listMarketplacePurchaseOrders(user.id, marketplaceAccountId, "CUSTOMER")),
      loadMarketplaceData("Supplier purchase orders", () =>
        listMarketplacePurchaseOrders(user.id, marketplaceAccountId, "SUPPLIER")),
    ]);

    errors.push(
      ...[
        ownedListingsResult.error,
        marketplaceAccountProfileResult.error,
        customerConfirmationsResult.error,
        capacityEntriesResult.error,
        supplierConfirmationsResult.error,
        customerPurchaseOrdersResult.error,
        supplierPurchaseOrdersResult.error,
      ].filter((error): error is MarketplaceDataErrorView => error !== null),
    );

    ownedListings = (ownedListingsResult.data ?? []).map(serializeListing);
    marketplaceAccountProfile = organizationProfileResult.data?.profile
      ?? marketplaceAccountProfileResult.data;
    factoryCapacityEntries = (capacityEntriesResult.data ?? []).map((entry) => ({
      id: entry.id,
      capacityMonth: entry.capacity_month.toISOString().slice(0, 7),
      capacityQuantity: entry.capacity_quantity.toString(),
      totalCapacity: entry.total_capacity.toString(),
      bookedCapacity: entry.booked_capacity.toString(),
      unit: entry.unit,
      notes: entry.notes,
    }));
    confirmations = [
      ...(customerConfirmationsResult.data ?? []).map((confirmation) => ({
        id: confirmation.id,
        role: "CUSTOMER" as const,
        confirmationNumber: confirmation.confirmation_number,
      })),
      ...(supplierConfirmationsResult.data ?? []).map((confirmation) => ({
        id: confirmation.id,
        role: "SUPPLIER" as const,
        confirmationNumber: confirmation.confirmation_number,
      })),
    ];
    purchaseOrders = [
      ...(customerPurchaseOrdersResult.data ?? []).map((order) => ({
        id: order.id,
        role: "CUSTOMER" as const,
        purchaseOrderNumber: order.purchase_order_number,
        confirmationStatus: order.confirmation.status,
        status: order.status,
      })),
      ...(supplierPurchaseOrdersResult.data ?? []).map((order) => ({
        id: order.id,
        role: "SUPPLIER" as const,
        purchaseOrderNumber: order.purchase_order_number,
        confirmationStatus: order.confirmation.status,
        status: order.status,
      })),
    ];

    const factoryCatalogResult = await loadMarketplaceData("Factory Catalog", () =>
      listMarketplaceFactoryCatalogItems(user.id, marketplaceAccountId));
    if (factoryCatalogResult.error) errors.push(factoryCatalogResult.error);
    factoryCatalogItems = (factoryCatalogResult.data ?? []).map((item) => ({
      id: item.id,
      category: item.category,
      subcategory: item.subcategory,
      gender: item.gender,
      styleName: item.style_name,
      photoUrl: item.photo_content_type
        ? `/workspace/${encodeURIComponent(workspaceId)}/marketplace/factory-catalog/${encodeURIComponent(item.id)}/photo?marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}`
        : null,
    }));
  }

  const clientMarketplaceAccounts: MarketplaceAccountView[] = marketplaceAccounts.map((organization) => ({
    marketplaceAccountId: organization.marketplaceAccountId,
    displayName: organization.displayName,
  }));
  const clientFactoryListings = (factoryResult.data ?? []).map(serializeListing);
  const clientBrandListings = (brandResult.data ?? []).map(serializeListing);

  return (
    <Page as="div" className="h-dvh max-w-none p-0 lg:p-0">
      <AdvancedMarketplaceWorkspace
        workspaceId={workspaceId}
        user={{
          fullName: user.full_name,
          profileName: user.profile_name,
          email: user.email,
          workspaceId: user.workspace_id,
        }}
        initialMode={mode}
        initialTab={queryTab(firstValue(query.tab))}
        selectedMarketplaceAccountId={selectedMarketplaceAccount?.marketplaceAccountId ?? ""}
        organizationId={organizationId}
        factoryListings={clientFactoryListings}
        brandListings={clientBrandListings}
        ownedListings={ownedListings}
        factoryCatalogItems={factoryCatalogItems}
        confirmations={confirmations}
        purchaseOrders={purchaseOrders}
        marketplaceAccounts={clientMarketplaceAccounts}
        marketplaceAccountProfile={marketplaceAccountProfile}
        factoryCapacityEntries={factoryCapacityEntries}
        errors={errors}
      />
    </Page>
  );
}
