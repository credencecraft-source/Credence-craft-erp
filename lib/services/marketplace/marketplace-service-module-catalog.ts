import type { MarketplaceServiceModuleKey } from "@prisma/client";

export type MarketplaceModuleMode = "factory" | "order";

export type MarketplaceServiceModuleDefinition = {
  key: MarketplaceServiceModuleKey;
  name: string;
  description: string;
  group: "I Need Orders" | "I Need a Factory";
  mode: MarketplaceModuleMode;
};

export const MARKETPLACE_SERVICE_MODULES: readonly MarketplaceServiceModuleDefinition[] = [
  {
    key: "BULK_ORDERS",
    name: "Bulk Orders",
    description: "Manage bulk order discovery and factory order tools.",
    group: "I Need Orders",
    mode: "order",
  },
  {
    key: "SAMPLE_ORDERS",
    name: "Sample Orders",
    description: "Manage sample order discovery and development workflows.",
    group: "I Need Orders",
    mode: "order",
  },
  {
    key: "BULK_FACTORY",
    name: "Bulk Factory",
    description: "Find and manage partners for bulk production requirements.",
    group: "I Need a Factory",
    mode: "factory",
  },
  {
    key: "SAMPLE_FACTORY",
    name: "Sample Factory",
    description: "Find and manage partners for samples and small production runs.",
    group: "I Need a Factory",
    mode: "factory",
  },
  {
    key: "CAD_PATTERN",
    name: "CAD & Pattern",
    description: "Find and manage CAD, pattern drafting, and grading services.",
    group: "I Need a Factory",
    mode: "factory",
  },
];

export function isMarketplaceServiceModuleKey(value: unknown): value is MarketplaceServiceModuleKey {
  return typeof value === "string"
    && MARKETPLACE_SERVICE_MODULES.some((module) => module.key === value);
}

export function getMarketplaceFactoryLabel(moduleKey: unknown): string | null {
  if (moduleKey === "BULK_ORDERS" || moduleKey === "BULK_FACTORY") return "Bulk Factory";
  if (moduleKey === "SAMPLE_ORDERS" || moduleKey === "SAMPLE_FACTORY") return "Sample Factory";
  return null;
}

export function getMarketplaceServiceModule(key: MarketplaceServiceModuleKey) {
  return MARKETPLACE_SERVICE_MODULES.find((module) => module.key === key);
}
