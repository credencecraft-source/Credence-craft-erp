"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import Button from "@/components/ui/Button";
import styles from "./marketplace-public-theme.module.css";
import MarketplaceDropdown from "./marketplace-dropdown";
import MarketplaceFilterBar from "./marketplace-filter-bar";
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
import { marketplaceRecordMatchesFilters } from "./marketplace-filter-logic";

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
  const [productCategory, setProductCategory] = useState("");
  const [moq, setMoq] = useState("");
  const [deliveryMonth, setDeliveryMonth] = useState("");
  const [sort, setSort] = useState("recommended");
  const [shortlist, setShortlist] = useState<PublicMarketplaceRecord[]>([]);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [toast, setToast] = useState("");

  const allRecords = useMemo(() => [...factoryRecords, ...orderRecords], [factoryRecords, orderRecords]);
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

  const locations = useMemo(
    () => Array.from(new Set([
      ...allRecords.map(recordLocation),
      ...brandProfiles.map((brand) => formatMarketplaceLocation(brand.city, brand.state, brand.country)),
    ].filter(Boolean))).sort((a, b) => a.localeCompare(b)),
    [allRecords, brandProfiles],
  );
  const certifications = useMemo(
    () => Array.from(new Set([
      ...allRecords.map((item) => item.account.certifications),
      ...brandProfiles.map((brand) => brand.certifications),
    ].flatMap((value) => (value ?? "").split(/[,;\n]/).map((item) => item.trim()).filter(Boolean))))
      .sort((a, b) => a.localeCompare(b)),
    [allRecords, brandProfiles],
  );
  const productCategories = useMemo(
    () => Array.from(new Set(factoryRecords.flatMap((item) => item.factoryProductCategories ?? [])))
      .sort((a, b) => a.localeCompare(b)),
    [factoryRecords],
  );
  const deliveryMonths = useMemo(
    () => Array.from(new Set(allRecords.flatMap((item) => [
      item.capacityMonth,
      item.targetDate?.slice(0, 7) ?? null,
      ...(item.factoryListings ?? []).map((listing) => listing.capacityMonth),
    ]).filter((value): value is string => Boolean(value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)))))
      .sort((a, b) => a.localeCompare(b))
      .map((value) => ({
        value,
        label: new Intl.DateTimeFormat(undefined, {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(`${value}-01T00:00:00.000Z`)),
      })),
    [allRecords],
  );
  const ordersById = useMemo(
    () => new Map(orderRecords.map((record) => [record.id, record])),
    [orderRecords],
  );
  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const certificationQuery = certification.toLocaleLowerCase();
    const filtered = factoryRecords.filter((item) => {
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
        && (!certificationQuery || (item.account.certifications ?? "").toLocaleLowerCase().includes(certificationQuery))
        && marketplaceRecordMatchesFilters(item, { productCategory, moq, deliveryMonth });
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
  }, [certification, deliveryMonth, factoryRecords, location, moq, productCategory, search, sort]);

  const filteredBrands = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const certificationQuery = certification.toLocaleLowerCase();
    const filtered = brandProfiles.filter((brand) => {
      const searchText = [
        brand.displayName,
        brand.companyProfile,
        brand.specializations,
        brand.city,
        brand.state,
        brand.country,
        brand.certifications,
      ].filter(Boolean).join(" ").toLocaleLowerCase();
      const brandLocation = formatMarketplaceLocation(brand.city, brand.state, brand.country);
      const hasMatchingOrder = !moq && !deliveryMonth
        || brand.orderIds.some((id) => {
          const order = ordersById.get(id);
          return order
            ? marketplaceRecordMatchesFilters(order, { productCategory: "", moq, deliveryMonth })
            : false;
        });
      return (!query || searchText.includes(query))
        && (!location || brandLocation === location)
        && (!certificationQuery || (brand.certifications ?? "").toLocaleLowerCase().includes(certificationQuery))
        && hasMatchingOrder;
    });

    return filtered.sort((a, b) => {
      if (sort === "name") return a.displayName.localeCompare(b.displayName);
      return b.orderCount - a.orderCount || a.displayName.localeCompare(b.displayName);
    });
  }, [brandProfiles, certification, deliveryMonth, location, moq, ordersById, search, sort]);

  const shortlistIds = shortlist.map((item) => item.id);

  const updateMode = useCallback((nextMode: MarketplaceMode) => {
    setMode(nextMode);
    setSort("recommended");
    setProductCategory("");
    const url = new URL(window.location.href);
    url.searchParams.set("mode", nextMode);
    url.searchParams.delete("resumeInquiry");
    window.history.pushState(null, "", `${url.pathname}${url.search}`);
  }, []);

  useEffect(() => {
    const syncMode = () => {
      const value = new URLSearchParams(window.location.search).get("mode");
      const nextMode: MarketplaceMode = value === "order" ? "order" : "factory";
      setMode(nextMode);
      setSort("recommended");
      if (value && value !== nextMode) {
        const url = new URL(window.location.href);
        url.searchParams.set("mode", nextMode);
        window.history.replaceState(null, "", `${url.pathname}${url.search}`);
      }
    };
    syncMode();
    window.addEventListener("popstate", syncMode);
    return () => window.removeEventListener("popstate", syncMode);
  }, []);

  const resetFilters = useCallback(() => {
    setSearch("");
    setLocation("");
    setCertification("");
    setProductCategory("");
    setMoq("");
    setDeliveryMonth("");
    setSort("recommended");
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

  const counts: Record<MarketplaceMode, number> = {
    factory: factoryRecords.length,
    order: brandProfiles.length,
  };
  const resultCount = mode === "factory" ? filteredItems.length : filteredBrands.length;

  return (
    <div className={`${styles.themeScope} ${styles.pageRoot} marketplace-root`} data-marketplace-theme="atelier-gold">
      <PublicNavbar
        mode={mode}
        counts={counts}
        shortlistCount={shortlist.length}
        authenticated={authenticated}
        workspaceId={workspaceId}
        search={search}
        onSearchChange={setSearch}
        onModeChange={updateMode}
        onOpenShortlist={() => setShortlistOpen(true)}
      />
      <main className="marketplace-main mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <MarketplaceFilterBar
          location={location}
          certification={certification}
          productCategory={productCategory}
          moq={moq}
          deliveryMonth={deliveryMonth}
          locations={locations}
          certifications={certifications}
          productCategories={productCategories}
          deliveryMonths={deliveryMonths}
          showProductCategory={mode === "factory"}
          onLocationChange={setLocation}
          onCertificationChange={setCertification}
          onProductCategoryChange={setProductCategory}
          onMoqChange={setMoq}
          onDeliveryMonthChange={setDeliveryMonth}
          onReset={resetFilters}
        />
        <div className="marketplace-results-layout">
          <section className="marketplace-results-content" aria-label="Marketplace results">
            <div className="marketplace-results-toolbar">
              <div className="marketplace-results-meta">
                <span className="marketplace-result-count">
                  {resultCount} {resultCount === 1 ? "result" : "results"}
                </span>
                <div className="marketplace-sort-control">
                  <span className="marketplace-sort-label marketplace-muted text-xs font-medium">Sort by</span>
                  <MarketplaceDropdown
                    label="Sort results"
                    value={sort}
                    onChange={setSort}
                    className="marketplace-sort-dropdown"
                    options={mode === "factory"
                      ? [
                        { value: "recommended", label: "Recommended" },
                        { value: "capacity", label: "Highest available capacity" },
                        { value: "moq", label: "Lowest MOQ" },
                        { value: "newest", label: "Newest" },
                      ]
                      : [
                        { value: "recommended", label: "Most active" },
                        { value: "name", label: "Brand name" },
                      ]}
                  />
                </div>
              </div>
            </div>
            {mode === "factory" ? (
              <MarketplaceCardGrid
                items={filteredItems}
                mode="factory"
                shortlistIds={shortlistIds}
                onToggleShortlist={toggleShortlist}
                onReset={resetFilters}
              />
            ) : (
              <BrandsSpotlightStrip brands={filteredBrands} />
            )}
          </section>
        </div>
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
