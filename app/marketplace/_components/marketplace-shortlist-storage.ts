export type MarketplaceShortlistEntry = {
  id: string;
  kind: "factory" | "order";
};

const STORAGE_KEY = "cc.marketplace.shortlist.v1";
export const MARKETPLACE_SHORTLIST_EVENT = "cc-marketplace-shortlist";

export function readMarketplaceShortlist(): MarketplaceShortlistEntry[] {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];

  return parsed.filter((entry): entry is MarketplaceShortlistEntry =>
    Boolean(entry)
    && typeof entry === "object"
    && typeof entry.id === "string"
    && (entry.kind === "factory" || entry.kind === "order"),
  ).slice(0, 4);
}

export function writeMarketplaceShortlist(entries: MarketplaceShortlistEntry[]) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, 4)));
  window.dispatchEvent(new Event(MARKETPLACE_SHORTLIST_EVENT));
}
