export function uniqueFactoryDirectoryListings<T extends { marketplaceAccountId: string }>(
  listings: readonly T[],
) {
  const seenAccountIds = new Set<string>();
  return listings.filter((listing) => {
    if (seenAccountIds.has(listing.marketplaceAccountId)) return false;
    seenAccountIds.add(listing.marketplaceAccountId);
    return true;
  });
}
