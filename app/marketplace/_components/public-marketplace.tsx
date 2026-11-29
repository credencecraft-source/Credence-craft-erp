"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import Button from "@/components/ui/Button";
import styles from "./marketplace-public-theme.module.css";
import HeroDiscoveryHeader from "./hero-discovery-header";
import BrandsSpotlightStrip, { type BrandSpotlight } from "./brands-spotlight-strip";
import MarketplaceCardGrid from "./marketplace-card-grid";
import PublicNavbar from "./public-navbar";
import ShortlistDrawer from "./shortlist-drawer";
import {
  MARKETPLACE_SHORTLIST_EVENT,
  readMarketplaceShortlist,
  writeMarketplaceShortlist,
} from "./marketplace-shortlist-storage";
import type {
  MarketplaceMode,
  PublicMarketplaceRecord,
} from "./marketplace-types";
import { formatMarketplaceLocation } from "./marketplace-types";

function recordLocation(item: PublicMarketplaceRecord) {
  return formatMarketplaceLocation(item.city, item.state, item.country);
}

export default function PublicMarketplace({
  factoryRecords,
  orderRecords,
  brandProfiles,
  authenticated,
  workspaceId,
  initialMode,
}: {
  factoryRecords: PublicMarketplaceRecord[];
  orderRecords: PublicMarketplaceRecord[];
  brandProfiles: BrandSpotlight[];
  authenticated: boolean;
  workspaceId?: string;
  initialMode: MarketplaceMode;
}) {
  const [mode, setMode] = useState<MarketplaceMode>(initialMode);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [certification, setCertification] = useState("");
  const [sort, setSort] = useState("recommended");
  const [selectedBrand, setSelectedBrand] = useState<BrandSpotlight | null>(null);
  const [shortlist, setShortlist] = useState<PublicMarketplaceRecord[]>([]);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [toast, setToast] = useState("");

  const allRecords = useMemo(() => [...factoryRecords, ...orderRecords], [factoryRecords, orderRecords]);
  const brands = brandProfiles;
  const syncShortlist = useCallback(() => {
    try {
      const savedEntries = readMarketplaceShortlist();
      const savedItems = savedEntries
        .map((entry) => allRecords.find((item) => item.id === entry.id))
        .filter((item): item is PublicMarketplaceRecord => Boolean(item));
      setShortlist(savedItems);
    } catch {
      setToast("This browser could not access the saved shortlist.");
    }
  }, [allRecords]);

  useEffect(() => {
    syncShortlist();
    window.addEventListener(MARKETPLACE_SHORTLIST_EVENT, syncShortlist);
    return () => window.removeEventListener(MARKETPLACE_SHORTLIST_EVENT, syncShortlist);
  }, [syncShortlist]);

  const orderItems = useMemo(
    () => orderRecords.filter((item) => !selectedBrand || selectedBrand.orderIds.includes(item.id)),
    [orderRecords, selectedBrand],
  );
  const modeRecords = mode === "factory" ? factoryRecords : orderItems;
  const locations = useMemo(
    () => Array.from(new Set(allRecords.map(recordLocation).filter(Boolean))).sort((a, b) => a.localeCompare(b)),
    [allRecords],
  );
  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const certificationQuery = certification.toLocaleLowerCase();
    const filtered = modeRecords.filter((item) => {
      const searchText = [
        item.account.displayName,
        item.title,
        item.description,
        item.specifications,
        item.brandName,
        item.city,
        item.state,
        item.country,
        item.account.certifications,
        item.account.specializations,
        ...(item.factoryListings ?? []).flatMap((listing) => [
          listing.title,
          listing.description,
          listing.specifications,
        ]),
      ].filter(Boolean).join(" ").toLocaleLowerCase();
      const itemLocation = recordLocation(item);
      return (!query || searchText.includes(query))
        && (!location || itemLocation === location)
        && (!certificationQuery || (item.account.certifications ?? "").toLocaleLowerCase().includes(certificationQuery));
    });

    return filtered.sort((a, b) => {
      if (sort === "capacity") {
        const capacity = (item: PublicMarketplaceRecord) => Math.max(
          0,
          ...(item.factoryListings ?? []).map((listing) => Number(listing.capacityQuantity ?? 0)),
          Number(item.capacityQuantity ?? 0),
        );
        return capacity(b) - capacity(a);
      }
      if (sort === "moq") {
        const minimum = (item: PublicMarketplaceRecord) => Math.min(
          Number.MAX_SAFE_INTEGER,
          ...(item.factoryListings ?? []).map((listing) => Number(listing.minimumOrderQuantity ?? Number.MAX_SAFE_INTEGER)),
          Number(item.minimumOrderQuantity ?? Number.MAX_SAFE_INTEGER),
        );
        return minimum(a) - minimum(b);
      }
      if (sort === "newest") return b.createdAt.localeCompare(a.createdAt);
      return b.account.isVerified === a.account.isVerified ? b.createdAt.localeCompare(a.createdAt) : Number(b.account.isVerified) - Number(a.account.isVerified);
    });
  }, [certification, location, modeRecords, search, sort]);

  const shortlistIds = shortlist.map((item) => item.id);

  const updateMode = useCallback((nextMode: MarketplaceMode) => {
    setMode(nextMode);
    if (nextMode !== "order") setSelectedBrand(null);
    const url = new URL(window.location.href);
    url.searchParams.set("mode", nextMode);
    url.searchParams.delete("resumeInquiry");
    window.history.pushState(null, "", `${url.pathname}${url.search}`);
  }, []);

  useEffect(() => {
    const syncMode = () => {
      const value = new URLSearchParams(window.location.search).get("mode");
      if (value === "factory" || value === "order" || value === "brands") setMode(value);
    };
    window.addEventListener("popstate", syncMode);
    return () => window.removeEventListener("popstate", syncMode);
  }, []);

  const resetFilters = useCallback(() => {
    setSearch("");
    setLocation("");
    setCertification("");
    setSort("recommended");
    setSelectedBrand(null);
  }, []);

  const toggleShortlist = useCallback((item: PublicMarketplaceRecord) => {
    const itemKind = item.providerType === "FACTORY" ? "factory" : "order";
    try {
      const current = readMarketplaceShortlist();
      if (current.some((entry) => entry.id === item.id)) {
        writeMarketplaceShortlist(current.filter((entry) => entry.id !== item.id));
        return;
      }
      if (current.length >= 4) {
        setToast("Shortlist up to four items at a time.");
        return;
      }
      if (current.some((entry) => entry.kind !== itemKind)) {
        setToast("Compare factories or orders separately.");
        return;
      }
      writeMarketplaceShortlist([...current, { id: item.id, kind: itemKind }]);
    } catch {
      setToast("This browser could not update the saved shortlist.");
    }
  }, []);

  const removeFromShortlist = useCallback((id: string) => {
    try {
      const current = readMarketplaceShortlist();
      writeMarketplaceShortlist(current.filter((entry) => entry.id !== id));
    } catch {
      setToast("This browser could not update the saved shortlist.");
    }
  }, []);

  const openBrandOrders = useCallback((brand: BrandSpotlight) => {
    setSelectedBrand(brand);
    updateMode("order");
  }, [updateMode]);

  const counts: Record<MarketplaceMode, number> = {
    factory: factoryRecords.length,
    order: orderRecords.length,
    brands: brands.length,
  };

  return (
    <div className={`${styles.themeScope} ${styles.pageRoot} marketplace-root`} data-marketplace-theme="atelier-gold">
      <PublicNavbar
        mode={mode}
        counts={counts}
        shortlistCount={shortlist.length}
        authenticated={authenticated}
        workspaceId={workspaceId}
        onModeChange={updateMode}
        onOpenShortlist={() => setShortlistOpen(true)}
      />
      <main className="marketplace-main mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <HeroDiscoveryHeader
          mode={mode}
          resultCount={filteredItems.length}
          search={search}
          location={location}
          certification={certification}
          sort={sort}
          locations={locations}
          onSearchChange={setSearch}
          onLocationChange={setLocation}
          onCertificationChange={setCertification}
          onSortChange={setSort}
          onReset={resetFilters}
        />

        {mode === "brands" ? (
          <BrandsSpotlightStrip brands={brands} onViewOrders={openBrandOrders} />
        ) : null}
        {mode === "order" && selectedBrand ? (
          <div className="marketplace-notice flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
            <p className="text-sm">Showing open orders from <strong>{selectedBrand.displayName}</strong></p>
            <Button type="button" variant="secondary" size="sm" className="marketplace-button marketplace-button--secondary" onClick={() => setSelectedBrand(null)}>Clear brand filter</Button>
          </div>
        ) : null}

        <MarketplaceCardGrid
          items={filteredItems}
          mode={mode}
          shortlistIds={shortlistIds}
          onToggleShortlist={toggleShortlist}
          onReset={resetFilters}
        />
        {toast ? (
          <div role="status" className="marketplace-toast fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-xl px-4 py-3 text-sm">
            <span>{toast}</span>
            <Button type="button" variant="ghost" size="sm" className="marketplace-button marketplace-button--quiet" aria-label="Dismiss message" onClick={() => setToast("")}>Dismiss</Button>
          </div>
        ) : null}
      </main>
      <ShortlistDrawer
        open={shortlistOpen}
        items={shortlist}
        onClose={() => setShortlistOpen(false)}
        onRemove={removeFromShortlist}
      />
    </div>
  );
}
