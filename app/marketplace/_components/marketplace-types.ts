export type MarketplaceMode = "factory" | "order";
export type InquiryTargetType = "LISTING" | "REQUIREMENT";

export type PublicMarketplaceAccount = {
  displayName: string;
  companyProfile: string | null;
  certifications: string | null;
  specializations: string | null;
  totalManpower?: number | null;
  skilledManpower?: number | null;
  productionLines?: number | null;
  isVerified: boolean;
};

export type PublicMarketplaceRecord = {
  id: string;
  targetType: InquiryTargetType;
  providerType: string;
  category: string;
  title: string;
  description: string;
  brandName: string | null;
  specifications: string | null;
  minimumOrderQuantity: string | null;
  unit: string | null;
  capacityMonth?: string | null;
  capacityQuantity?: string | null;
  price: string | null;
  currency: string;
  city: string | null;
  state: string | null;
  country: string | null;
  createdAt: string;
  targetDate?: string | null;
  factoryListings?: PublicFactoryListing[];
  factoryProductCategories?: string[];
  account: PublicMarketplaceAccount;
};

export type PublicFactoryListing = {
  id: string;
  title: string;
  description: string;
  category: string;
  specifications: string | null;
  minimumOrderQuantity: string | null;
  unit: string | null;
  capacityMonth: string | null;
  capacityQuantity: string | null;
};

export type PublicMarketplaceAccountOption = {
  marketplaceAccountId: string;
  displayName: string;
};

export function createMarketplaceFactorySlug(displayName: string, id: string) {
  const nameSlug = displayName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");

  return `${nameSlug || "factory"}--${id}`;
}

export function getMarketplaceFactoryIdFromSlug(slug: string) {
  const separator = slug.lastIndexOf("--");
  if (separator <= 0) return null;

  const id = slug.slice(separator + 2);
  return /^[A-Za-z0-9_-]{1,80}$/.test(id) ? id : null;
}

export function formatMarketplaceCategory(value: string) {
  return value
    .replaceAll("_", " ")
    .toLocaleLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase());
}

export function formatMarketplaceLocation(...parts: Array<string | null | undefined>) {
  const seen = new Set<string>();
  const formatted: string[] = [];

  for (const part of parts) {
    const trimmed = part?.trim();
    if (!trimmed) continue;

    const key = trimmed.toLocaleUpperCase();
    const canonical = key === "BENGALARU" || key === "BENGALURU" || key === "BANGALORE" || key === "BANGLAORE"
      ? "BENGALURU"
      : key;
    if (seen.has(canonical)) continue;
    seen.add(canonical);

    if (canonical === "BENGALURU") {
      formatted.push("Bengaluru");
      continue;
    }

    if (canonical.length <= 3 && /^[A-Z]+$/.test(canonical)) {
      formatted.push(canonical);
      continue;
    }

    formatted.push(canonical
      .toLocaleLowerCase()
      .replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase()));
  }

  return formatted.join(", ");
}
