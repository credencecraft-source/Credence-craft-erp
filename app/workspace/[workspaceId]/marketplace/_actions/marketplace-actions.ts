"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";

import { requireSessionUser } from "@/lib/auth/session-manager";
import {
  acceptMarketplaceListing,
  createMarketplaceFactoryCatalogItem,
  createMarketplaceListing,
  deleteMarketplaceFactoryCatalogItem,
  deleteMarketplaceFactoryCapacityEntry,
  updateMarketplaceFactoryCatalogItem,
  updateMarketplaceAccountProfile,
  updateMarketplaceAccountProfileForOrganization,
  connectMarketplaceAccountToOrganization,
  issueMarketplaceSalesConfirmation,
  MarketplaceError,
  saveMarketplaceFactoryCapacityEntry,
  submitDirectMarketplacePurchaseOrder,
  archiveMarketplaceListing,
  submitMarketplacePurchaseOrder,
} from "@/lib/services/marketplace/marketplace-service";

export type MarketplaceActionState = {
  error?: string;
  success?: string;
};

function marketplacePath(workspaceId: string) {
  return `/workspace/${encodeURIComponent(workspaceId)}/marketplace`;
}

function marketplaceFactoryCatalogPath(workspaceId: string) {
  return `${marketplacePath(workspaceId)}/factory-catalog`;
}

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function marketplaceMode(formData: FormData) {
  return text(formData, "mode") === "order" ? "order" : "factory";
}

function marketplaceReturnUrl(
  workspaceId: string,
  tab: string,
  marketplaceAccountId: string,
  mode: string,
  notice: string,
) {
  const query = new URLSearchParams({ tab, marketplaceAccountId, mode, notice });
  return `${marketplacePath(workspaceId)}?${query.toString()}`;
}

async function requireWorkspaceUser(workspaceId: string) {
  const user = await requireSessionUser();
  if (!user.workspace_id || user.workspace_id !== workspaceId) notFound();
  return user;
}

export async function createMarketplaceListingAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const marketplaceAccountId = text(formData, "marketplaceAccountId");

  try {
    await createMarketplaceListing(user.id, {
      marketplaceAccountId,
      providerType: text(formData, "providerType"),
      category: text(formData, "category"),
      title: text(formData, "title"),
      description: text(formData, "description"),
      brandName: text(formData, "brandName"),
      specifications: text(formData, "specifications"),
      minimumOrderQuantity: text(formData, "minimumOrderQuantity"),
      unit: text(formData, "unit"),
      capacityMonth: text(formData, "capacityMonth"),
      capacityQuantity: text(formData, "capacityQuantity"),
      price: text(formData, "price"),
      currency: text(formData, "currency"),
      locationCity: text(formData, "locationCity"),
      locationState: text(formData, "locationState"),
      locationCountry: text(formData, "locationCountry"),
    });
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }

  revalidatePath(marketplacePath(workspaceId));
  redirect(marketplaceReturnUrl(workspaceId, "my-listings", marketplaceAccountId, marketplaceMode(formData), "listing-published"));
}

export async function archiveMarketplaceListingAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const marketplaceAccountId = text(formData, "marketplaceAccountId");
  if (text(formData, "confirm") !== "yes") {
    return { error: "Confirm that this listing should be archived." };
  }

  try {
    await archiveMarketplaceListing(user.id, marketplaceAccountId, text(formData, "recordId"));
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }

  revalidatePath(marketplacePath(workspaceId));
  redirect(marketplaceReturnUrl(workspaceId, "my-listings", marketplaceAccountId, marketplaceMode(formData), "listing-archived"));
}

export async function acceptMarketplaceListingAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const marketplaceAccountId = text(formData, "marketplaceAccountId");
  try {
    await acceptMarketplaceListing(user.id, {
      marketplaceAccountId,
      listingId: text(formData, "listingId"),
      quantity: text(formData, "quantity"),
      unit: text(formData, "unit"),
      targetDate: text(formData, "targetDate"),
      message: text(formData, "message"),
    });
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }
  revalidatePath(marketplacePath(workspaceId));
  redirect(marketplaceReturnUrl(workspaceId, "acceptances", marketplaceAccountId, marketplaceMode(formData), "listing-accepted"));
}

export async function issueMarketplaceSalesConfirmationAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const marketplaceAccountId = text(formData, "marketplaceAccountId");
  try {
    await issueMarketplaceSalesConfirmation(user.id, {
      marketplaceAccountId,
      acceptanceId: text(formData, "acceptanceId"),
      confirmationNumber: text(formData, "confirmationNumber"),
      quantity: text(formData, "quantity"),
      unit: text(formData, "unit"),
      price: text(formData, "price"),
      currency: text(formData, "currency"),
      deliveryDate: text(formData, "deliveryDate"),
      terms: text(formData, "terms"),
    });
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }
  revalidatePath(marketplacePath(workspaceId));
  redirect(marketplaceReturnUrl(workspaceId, "acceptances", marketplaceAccountId, marketplaceMode(formData), "sales-confirmation-issued"));
}

export async function submitMarketplacePurchaseOrderAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const marketplaceAccountId = text(formData, "marketplaceAccountId");
  try {
    await submitMarketplacePurchaseOrder(user.id, {
      marketplaceAccountId,
      confirmationId: text(formData, "confirmationId"),
      purchaseOrderNumber: text(formData, "purchaseOrderNumber"),
      quantity: text(formData, "quantity"),
      unit: text(formData, "unit"),
      price: text(formData, "price"),
      currency: text(formData, "currency"),
      deliveryDate: text(formData, "deliveryDate"),
      notes: text(formData, "notes"),
    });
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }
  revalidatePath(marketplacePath(workspaceId));
  redirect(marketplaceReturnUrl(workspaceId, "purchase-orders", marketplaceAccountId, marketplaceMode(formData), "purchase-order-submitted"));
}

export async function submitDirectMarketplacePurchaseOrderAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const marketplaceAccountId = text(formData, "marketplaceAccountId");
  try {
    await submitDirectMarketplacePurchaseOrder(user.id, {
      marketplaceAccountId,
      confirmationId: text(formData, "confirmationId"),
    });
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }
  revalidatePath(marketplacePath(workspaceId));
  redirect(marketplaceReturnUrl(workspaceId, "purchase-orders", marketplaceAccountId, marketplaceMode(formData), "purchase-order-sent"));
}

async function catalogPhotoBytes(formData: FormData) {
  const value = formData.get("photo");
  if (value === null || value === "") return null;
  if (!(value instanceof File)) {
    throw new MarketplaceError("Choose a valid product photo.");
  }
  if (value.size === 0 && !value.name) return null;
  if (value.size > 500 * 1024) {
    throw new MarketplaceError("Product photos must be 500 KB or smaller.");
  }
  return new Uint8Array(await value.arrayBuffer());
}

function factoryCatalogItemUrl(
  workspaceId: string,
  itemId: string,
  marketplaceAccountId: string,
  notice: string,
  organizationId?: string,
) {
  const query = new URLSearchParams({ marketplaceAccountId, mode: "order", notice });
  if (organizationId) query.set("organizationId", organizationId);
  return `${marketplaceFactoryCatalogPath(workspaceId)}/${encodeURIComponent(itemId)}?${query.toString()}`;
}

export async function createMarketplaceFactoryCatalogItemAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  let item: Awaited<ReturnType<typeof createMarketplaceFactoryCatalogItem>>;
  try {
    item = await createMarketplaceFactoryCatalogItem(user.id, {
      marketplaceAccountId: text(formData, "marketplaceAccountId"),
      category: text(formData, "category"),
      subcategory: text(formData, "subcategory"),
      gender: text(formData, "gender"),
      styleName: text(formData, "styleName"),
      photoBytes: await catalogPhotoBytes(formData),
    });
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }

  revalidatePath(marketplacePath(workspaceId));
  revalidatePath(`${marketplaceFactoryCatalogPath(workspaceId)}/${encodeURIComponent(item.id)}`);
  redirect(factoryCatalogItemUrl(
    workspaceId,
    item.id,
    text(formData, "marketplaceAccountId"),
    "factory-catalog-item-created",
    text(formData, "organizationId") || undefined,
  ));
}

export async function updateMarketplaceFactoryCatalogItemAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const marketplaceAccountId = text(formData, "marketplaceAccountId");
  const itemId = text(formData, "itemId");
  try {
    await updateMarketplaceFactoryCatalogItem(user.id, {
      marketplaceAccountId,
      itemId,
      category: text(formData, "category"),
      subcategory: text(formData, "subcategory"),
      gender: text(formData, "gender"),
      styleName: text(formData, "styleName"),
      photoBytes: await catalogPhotoBytes(formData),
      removePhoto: text(formData, "removePhoto") === "yes",
    });
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }

  revalidatePath(marketplacePath(workspaceId));
  revalidatePath(`${marketplaceFactoryCatalogPath(workspaceId)}/${encodeURIComponent(itemId)}`);
  redirect(factoryCatalogItemUrl(
    workspaceId,
    itemId,
    marketplaceAccountId,
    "factory-catalog-item-updated",
    text(formData, "organizationId") || undefined,
  ));
}

export async function deleteMarketplaceFactoryCatalogItemAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const marketplaceAccountId = text(formData, "marketplaceAccountId");
  const itemId = text(formData, "itemId");
  if (text(formData, "confirm") !== "yes") {
    return { error: "Confirm that this Factory Catalog item should be deleted." };
  }
  try {
    await deleteMarketplaceFactoryCatalogItem(user.id, marketplaceAccountId, itemId);
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }

  revalidatePath(marketplacePath(workspaceId));
  const organizationId = text(formData, "organizationId");
  const returnQuery = new URLSearchParams({
    tab: organizationId ? "profile" : "my-listings",
    marketplaceAccountId,
    mode: "order",
    notice: "factory-catalog-item-deleted",
  });
  if (organizationId) returnQuery.set("organizationId", organizationId);
  redirect(`${marketplacePath(workspaceId)}?${returnQuery.toString()}`);
}

export async function updateMarketplaceFactoryProfileAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const organizationId = text(formData, "organizationId");
  try {
    const input = {
      marketplaceAccountId: text(formData, "marketplaceAccountId"),
      section: text(formData, "section"),
      displayName: text(formData, "displayName"),
      email: text(formData, "email"),
      mobileNumber: text(formData, "mobileNumber"),
      companyProfile: text(formData, "companyProfile"),
      addressLine1: text(formData, "addressLine1"),
      addressLine2: text(formData, "addressLine2"),
      city: text(formData, "city"),
      state: text(formData, "state"),
      country: text(formData, "country"),
      postalCode: text(formData, "postalCode"),
      gstNumber: text(formData, "gstNumber"),
      certificationsText: text(formData, "certificationsText"),
      totalManpower: text(formData, "totalManpower"),
      skilledManpower: text(formData, "skilledManpower"),
      productionLines: text(formData, "productionLines"),
      specializedInText: text(formData, "specializedInText"),
    };
    if (organizationId) {
      await updateMarketplaceAccountProfileForOrganization(user.id, organizationId, input);
    } else {
      await updateMarketplaceAccountProfile(user.id, input);
    }
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }

  revalidatePath(marketplacePath(workspaceId));
  if (organizationId) {
    revalidatePath(
      `/workspace/${encodeURIComponent(workspaceId)}/organizations/${encodeURIComponent(organizationId)}`,
      "layout",
    );
  }
  return { success: "Factory profile changes saved." };
}

export async function connectMarketplaceFactoryProfileAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  const organizationId = text(formData, "organizationId");
  if (!organizationId) return { error: "Select a Workspace organization before connecting its profile." };

  let account: Awaited<ReturnType<typeof connectMarketplaceAccountToOrganization>>;
  try {
    account = await connectMarketplaceAccountToOrganization(user.id, organizationId);
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    if (error instanceof Error && error.message.startsWith("Access denied:")) {
      return { error: error.message };
    }
    throw error;
  }

  revalidatePath(marketplacePath(workspaceId));
  revalidatePath(
    `/workspace/${encodeURIComponent(workspaceId)}/organizations/${encodeURIComponent(organizationId)}`,
    "layout",
  );
  const query = new URLSearchParams({
    tab: "profile",
    mode: "order",
    organizationId,
    marketplaceAccountId: account.marketplaceAccountId,
    notice: "profile-linked",
  });
  redirect(`${marketplacePath(workspaceId)}?${query.toString()}`);
}

export async function saveMarketplaceFactoryCapacityEntryAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  try {
    await saveMarketplaceFactoryCapacityEntry(user.id, {
      marketplaceAccountId: text(formData, "marketplaceAccountId"),
      entryId: text(formData, "entryId") || undefined,
      capacityMonth: text(formData, "capacityMonth"),
      totalCapacity: text(formData, "totalCapacity"),
      bookedCapacity: text(formData, "bookedCapacity"),
      unit: text(formData, "unit"),
      notes: text(formData, "notes"),
    });
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }

  revalidatePath(marketplacePath(workspaceId));
  return { success: "Monthly capacity saved." };
}

export async function deleteMarketplaceFactoryCapacityEntryAction(
  workspaceId: string,
  _previousState: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await requireWorkspaceUser(workspaceId);
  if (text(formData, "confirm") !== "yes") {
    return { error: "Confirm that this monthly capacity entry should be deleted." };
  }
  try {
    await deleteMarketplaceFactoryCapacityEntry(
      user.id,
      text(formData, "marketplaceAccountId"),
      text(formData, "entryId"),
    );
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }

  revalidatePath(marketplacePath(workspaceId));
  return { success: "Monthly capacity entry deleted." };
}
