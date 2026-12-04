"use server";

import { getSessionUser } from "@/lib/auth/session-manager";
import {
  createMarketplaceInquiry,
  listMarketplaceWriteAccounts,
  MarketplaceError,
} from "@/lib/services/marketplace/marketplace-service";
import type { PublicMarketplaceAccountOption } from "../_components/marketplace-types";

export type PublicInquiryActionState = {
  error?: string;
  success?: string;
};

export type PublicInquiryAccountsActionState = {
  accounts?: PublicMarketplaceAccountOption[];
  error?: string;
};

export async function loadPublicMarketplaceInquiryAccountsAction(): Promise<PublicInquiryAccountsActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session has expired. Sign in again to continue." };

  const accounts = await listMarketplaceWriteAccounts(user.id);
  return {
    accounts: accounts.map((account) => ({
      marketplaceAccountId: account.marketplaceAccountId,
      displayName: account.displayName,
    })),
  };
}

function formText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function validDate(value: string) {
  if (!value) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? value
    : null;
}

export async function submitPublicMarketplaceInquiryAction(
  _previousState: PublicInquiryActionState,
  formData: FormData,
): Promise<PublicInquiryActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session has expired. Sign in again to send this inquiry." };

  const marketplaceAccountId = formText(formData, "marketplaceAccountId");
  const targetId = formText(formData, "targetId");
  const targetType = formText(formData, "targetType");
  const quantity = formText(formData, "quantity");
  const requestedDate = formText(formData, "targetDate");
  const targetMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(requestedDate) ? requestedDate : "";
  const targetDate = targetMonth ? `${targetMonth}-01` : validDate(requestedDate);
  const productCategory = formText(formData, "productCategory");
  const notes = formText(formData, "notes");

  if (requestedDate && targetDate === null) return { error: "Enter a valid target date or delivery month." };
  if (!quantity || !/^\d{1,11}(?:\.\d{1,3})?$/.test(quantity) || Number(quantity) <= 0) {
    return { error: "Enter a positive quantity with up to three decimal places." };
  }
  if (productCategory.length > 100) return { error: "Product category must be 100 characters or fewer." };
  if (notes.length > 1800) return { error: "Inquiry notes must be 1,800 characters or fewer." };

  const message = [
    productCategory ? `PRODUCT CATEGORY: ${productCategory}` : "",
    `REQUESTED QUANTITY: ${quantity}`,
    targetDate ? `${targetMonth ? "TARGET DELIVERY MONTH" : "TARGET DATE"}: ${targetMonth || targetDate}` : "",
    notes ? `NOTES: ${notes}` : "PLEASE SHARE DETAILS AND NEXT STEPS.",
  ].filter(Boolean).join("\n");

  try {
    await createMarketplaceInquiry(user.id, {
      marketplaceAccountId,
      targetType,
      targetId,
      message,
    });
    return { success: "Inquiry sent to the Marketplace account." };
  } catch (error) {
    if (error instanceof MarketplaceError) return { error: error.message };
    throw error;
  }
}
