"use client";

import { useActionState, useMemo, useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Factory,
  Gauge,
  Menu,
  PackageCheck,
  PanelsTopLeft,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Tabs from "@/components/ui/Tabs";
import MarketplaceFactoryCatalogPhoto from "./marketplace-factory-catalog-photo";
import MarketplaceFactoryProfileEditor, {
  type MarketplaceFactoryCapacityEntryView,
} from "./marketplace-factory-profile-editor";
import { uniqueFactoryDirectoryListings } from "./marketplace-factory-directory";
import MarketplaceLifecycleAction from "./marketplace-lifecycle-action";
import {
  connectMarketplaceFactoryProfileAction,
  type MarketplaceActionState,
} from "../_actions/marketplace-actions";

export type MarketplaceListingView = {
  id: string;
  marketplaceAccountId: string;
  providerType: "FACTORY" | "BRAND" | "RAW_MATERIAL_SUPPLIER" | "SERVICE_PROVIDER";
  category: string;
  title: string;
  description: string;
  specifications: string | null;
  brandName: string | null;
  minimumOrderQuantity: string | null;
  unit: string | null;
  capacityMonth: string | null;
  capacityQuantity: string | null;
  price: string | null;
  currency: string;
  locationCity: string | null;
  locationState: string | null;
  locationCountry: string | null;
  status: string;
  createdAt: string;
  displayName: string;
};

export type MarketplaceFactoryCatalogItemView = {
  id: string;
  category: string;
  subcategory: string;
  gender: string;
  styleName: string;
  photoUrl: string | null;
};

export type MarketplaceAccountView = {
  marketplaceAccountId: string;
  displayName: string;
};

export type MarketplaceAccountProfileView = {
  displayName: string;
  accountEmail: string | null;
  mobileNumber: string | null;
  gstNumber: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  pinCode: string | null;
  companyProfile: string | null;
  certificationsText: string | null;
  specializedInText: string | null;
  totalManpower: number | null;
  skilledManpower: number | null;
  productionLines: number | null;
};

export type MarketplaceConfirmationView = {
  id: string;
  role: "CUSTOMER" | "SUPPLIER";
  confirmationNumber: string;
};

export type MarketplacePurchaseOrderView = {
  id: string;
  role: "CUSTOMER" | "SUPPLIER";
  purchaseOrderNumber: string;
  confirmationStatus: string;
  status: string;
};

export type MarketplaceDataErrorView = {
  section: string;
  message: string;
};

type MarketplaceTab = "dashboard" | "discover" | "styles" | "orders" | "po" | "profile";
type RoleMode = "factory" | "order";

const NOTICE_MESSAGES: Record<string, string> = {
  "listing-published": "Your Marketplace listing has been published.",
  "listing-archived": "The Marketplace listing has been archived.",
  "listing-accepted": "The listing terms were submitted successfully.",
  "sales-confirmation-issued": "The Marketplace sales confirmation has been issued.",
  "purchase-order-submitted": "The Marketplace purchase order has been submitted.",
  "purchase-order-sent": "The Marketplace purchase order has been created and sent.",
  "factory-catalog-item-deleted": "The Factory Catalog item was deleted.",
  "profile-linked": "The Workspace organization profile is now connected to its Marketplace factory profile.",
};

function tabFromQuery(value: string | null): MarketplaceTab {
  switch (value) {
    case "discover":
      return "discover";
    case "styles":
    case "my-styles":
    case "my-listings":
      return "styles";
    case "orders":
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
function queryValueForTab(tab: MarketplaceTab) {
  switch (tab) {
    case "styles":
      return "my-listings";
    case "orders":
      return "acceptances";
    case "po":
      return "purchase-orders";
    default:
      return tab;
  }
}

function formatMoney(value: string, currency: string) {
  return `${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}

function listingLocation(listing: MarketplaceListingView) {
  return [listing.locationCity, listing.locationState, listing.locationCountry].filter(Boolean).join(", ");
}

export default function AdvancedMarketplaceWorkspace({
  workspaceId,
  user,
  initialMode,
  initialTab,
  selectedMarketplaceAccountId,
  factoryListings,
  brandListings,
  ownedListings,
  factoryCatalogItems,
  confirmations,
  purchaseOrders,
  marketplaceAccounts,
  organizationId,
  marketplaceAccountProfile,
  factoryCapacityEntries,
  errors,
}: {
  workspaceId: string;
  user: {
    fullName: string | null;
    profileName: string | null;
    email: string | null;
    workspaceId: string;
  };
  initialMode: RoleMode;
  initialTab: MarketplaceTab;
  selectedMarketplaceAccountId: string;
  factoryListings: MarketplaceListingView[];
  brandListings: MarketplaceListingView[];
  ownedListings: MarketplaceListingView[];
  factoryCatalogItems: MarketplaceFactoryCatalogItemView[];
  confirmations: MarketplaceConfirmationView[];
  purchaseOrders: MarketplacePurchaseOrderView[];
  marketplaceAccounts: MarketplaceAccountView[];
  organizationId: string | null;
  marketplaceAccountProfile: MarketplaceAccountProfileView | null;
  factoryCapacityEntries: MarketplaceFactoryCapacityEntryView[];
  errors: MarketplaceDataErrorView[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const roleMode: RoleMode = searchParams.has("mode")
    ? searchParams.get("mode") === "order" ? "order" : "factory"
    : initialMode;
  const activeTab = searchParams.has("tab")
    ? tabFromQuery(searchParams.get("tab"))
    : initialTab;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [accountOpen, setAccountOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [certification, setCertification] = useState("");
  const [sort, setSort] = useState("latest");
  const [profileListing, setProfileListing] = useState<MarketplaceListingView | null>(null);
  const [termsListing, setTermsListing] = useState<MarketplaceListingView | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const activeMarketplaceAccount = marketplaceAccounts.find(
    (account) => account.marketplaceAccountId === selectedMarketplaceAccountId,
  ) ?? (roleMode === "order" && organizationId ? undefined : marketplaceAccounts[0]);
  const roleListings = roleMode === "factory" ? factoryListings : brandListings;
  const roleQuotations = confirmations.filter((confirmation) =>
    confirmation.role === (roleMode === "factory" ? "SUPPLIER" : "CUSTOMER"));

  const locations = useMemo(
    () => Array.from(new Set(roleListings.map(listingLocation).filter(Boolean)))
      .sort((left, right) => left.localeCompare(right)),
    [roleListings],
  );

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();
    const certificationQuery = certification.trim().toLowerCase();
    const results = roleListings.filter((listing) => {
      const haystack = [
        listing.title,
        listing.description,
        listing.brandName,
        listing.displayName,
        listing.locationCity,
        listing.locationState,
        listing.locationCountry,
      ].filter(Boolean).join(" ").toLowerCase();
      return (!query || haystack.includes(query))
        && (!category || listing.category === category)
        && (!location || listingLocation(listing) === location)
        && (roleMode !== "factory"
          || !certificationQuery
          || (listing.specifications ?? "").toLowerCase().includes(certificationQuery));
    });

    return [...results].sort((left, right) => {
      if (sort === "price-low") return Number(left.price ?? 0) - Number(right.price ?? 0);
      if (sort === "price-high") return Number(right.price ?? 0) - Number(left.price ?? 0);
      if (sort === "minimum-order") {
        return Number(left.minimumOrderQuantity ?? 0) - Number(right.minimumOrderQuantity ?? 0);
      }
      if (sort === "latest") return right.createdAt.localeCompare(left.createdAt);
      return 0;
    });
  }, [category, certification, location, roleListings, roleMode, search, sort]);

  const factoryDirectoryListings = useMemo(
    () => uniqueFactoryDirectoryListings(filteredListings),
    [filteredListings],
  );

  const comparedListings = factoryListings.filter((listing) => compareIds.includes(listing.id));
  const createActionHref = roleMode === "order"
    ? `/workspace/${encodeURIComponent(workspaceId)}/marketplace/factory-catalog/create${activeMarketplaceAccount ? `?marketplaceAccountId=${encodeURIComponent(activeMarketplaceAccount.marketplaceAccountId)}` : ""}`
    : `/workspace/${encodeURIComponent(workspaceId)}/marketplace/listings/create?mode=${roleMode}${activeMarketplaceAccount ? `&marketplaceAccountId=${encodeURIComponent(activeMarketplaceAccount.marketplaceAccountId)}` : ""}`;
  const createActionLabel = roleMode === "order" ? "Add catalog item" : "Create Listing";

  const updateQuery = (updates: { mode?: RoleMode; tab?: MarketplaceTab; notice?: string | null }) => {
    const query = new URLSearchParams(searchParams.toString());
    if (updates.mode) query.set("mode", updates.mode);
    if (updates.tab) query.set("tab", queryValueForTab(updates.tab));
    if (activeMarketplaceAccount) query.set("marketplaceAccountId", activeMarketplaceAccount.marketplaceAccountId);
    if (updates.notice === null) query.delete("notice");
    else if (updates.notice) query.set("notice", updates.notice);
    window.history.pushState(null, "", `${pathname}?${query.toString()}`);
  };

  const selectTab = (tab: MarketplaceTab) => {
    setSidebarOpen(false);
    updateQuery({ tab, notice: null });
  };

  const switchRole = (mode: RoleMode) => {
    setSearch("");
    setCategory("");
    setLocation("");
    setCertification("");
    updateQuery({ mode, tab: "dashboard", notice: null });
  };

  const toggleCompare = (listingId: string) => {
    setCompareIds((current) => {
      if (current.includes(listingId)) return current.filter((id) => id !== listingId);
      if (current.length >= 3) return current;
      return [...current, listingId];
    });
  };

  const notice = searchParams.get("notice") ?? "";
  const noticeMessage = NOTICE_MESSAGES[notice] ?? (notice ? notice.replaceAll("-", " ") : "");
  const displayName = user.fullName || user.profileName || user.email || "Marketplace account";
  const navItems: Array<{ value: MarketplaceTab; label: string; icon: ComponentType<{ className?: string }> }> = [
    { value: "dashboard", label: "Dashboard", icon: Gauge },
    { value: "discover", label: roleMode === "factory" ? "Factories" : "Discover", icon: PanelsTopLeft },
    { value: "styles", label: roleMode === "order" ? "Factory Catalog" : "My Styles", icon: PackageCheck },
    { value: "orders", label: "Quotation", icon: ShoppingBag },
    { value: "po", label: "PO", icon: ClipboardList },
    { value: "profile", label: roleMode === "order" ? "My Factory" : "Profile", icon: UserRound },
  ];

  return (
    <>
      <main className="h-dvh w-full min-w-0 overflow-hidden bg-[var(--erp-surface-soft)] text-[var(--erp-text)]">
        <div className="flex h-full min-h-0 min-w-0">
          {sidebarOpen ? (
            <Button
              type="button"
              variant="ghost"
              aria-label="Close navigation"
              className="fixed inset-0 z-40 h-full w-full rounded-none p-0 md:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <span className="sr-only">Close navigation</span>
            </Button>
          ) : null}
          <aside
            onMouseEnter={() => setSidebarCollapsed(false)}
            onMouseLeave={() => setSidebarCollapsed(true)}
            className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--erp-border)] bg-[var(--erp-surface)] transition-all duration-150 ease-out md:static md:z-auto md:translate-x-0 ${sidebarCollapsed ? "md:w-16" : "md:w-60"}`}
          >
            <div className={`flex h-14 shrink-0 items-center border-b border-[var(--erp-border)] ${sidebarCollapsed && !sidebarOpen ? "justify-center px-2" : "gap-3 px-4"}`}>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--erp-border)]">
                <PanelsTopLeft className="h-4 w-4" />
              </div>
              <div className={`${sidebarCollapsed && !sidebarOpen ? "hidden" : "min-w-0"}`}>
                <p className="truncate text-sm font-semibold">CredenceCraft</p>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--erp-muted)]">Marketplace</p>
              </div>
            </div>
            <nav className="flex-1 space-y-1 p-3" aria-label="Marketplace navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.value;
                return (
                  <Button
                    key={item.value}
                    type="button"
                    variant="ghost"
                    title={sidebarCollapsed && !sidebarOpen ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    onClick={() => selectTab(item.value)}
                    className={`flex h-10 w-full items-center rounded-lg border text-sm font-medium ${sidebarCollapsed && !sidebarOpen ? "justify-center px-2" : "justify-start gap-3 px-3"} ${active ? "border-[var(--erp-border)] bg-[var(--erp-surface-soft)] text-[var(--erp-text)]" : "border-transparent text-[var(--erp-muted)]"}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {(!sidebarCollapsed || sidebarOpen) ? item.label : null}
                  </Button>
                );
              })}
            </nav>
            <div className="border-t border-[var(--erp-border)] p-3">
              <Link href={createActionHref} className="block">
                <Button type="button" className={`h-10 w-full ${sidebarCollapsed && !sidebarOpen ? "px-2" : ""}`}>
                  <span className="text-base leading-none">+</span>
                  {(!sidebarCollapsed || sidebarOpen) ? createActionLabel : null}
                </Button>
              </Link>
            </div>
          </aside>

          <section className="flex min-h-0 min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-[var(--erp-border)] bg-[var(--erp-surface)] px-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="md:hidden"
                  onClick={() => { setSidebarOpen(true); setSidebarCollapsed(false); }}
                  aria-label="Open navigation"
                >
                  <Menu className="h-4 w-4" />
                </Button>
                <span className="hidden truncate text-sm font-semibold sm:block">CredenceCraft Marketplace</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden items-center gap-2 sm:flex">
                  {roleMode === "factory" ? <Factory className="h-4 w-4 text-[var(--erp-muted)]" /> : <ShoppingBag className="h-4 w-4 text-[var(--erp-muted)]" />}
                </div>
                <Select
                  name="roleMode"
                  label=""
                  aria-label="Marketplace role"
                  value={roleMode}
                  onChange={(event) => switchRole(event.target.value as RoleMode)}
                  className="h-9 w-36 py-1.5 leading-normal sm:w-44"
                >
                  <option value="factory">I Need a Factory</option>
                  <option value="order">I Need Orders</option>
                </Select>
                <Button type="button" variant="secondary" className="h-9" aria-label="Account" onClick={() => setAccountOpen(true)}>
                  <UserRound className="h-4 w-4" />
                  <span className="hidden sm:inline">Account</span>
                </Button>
              </div>
            </header>

            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 lg:p-8">
              <div className="mx-auto max-w-7xl space-y-5">
                {noticeMessage ? (
                  <div role="status" className="rounded-lg border border-[var(--erp-border)] bg-[var(--erp-surface)] px-4 py-3 text-sm">
                    {noticeMessage}
                  </div>
                ) : null}
                {activeTab === "dashboard" ? (
                  <DashboardView
                    roleMode={roleMode}
                    factoryCount={factoryListings.length}
                    brandCount={brandListings.length}
                    styleCount={roleMode === "order" ? factoryCatalogItems.length : ownedListings.length}
                    quotationCount={roleQuotations.length}
                    confirmationCount={roleQuotations.length}
                    purchaseOrderCount={purchaseOrders.filter((order) =>
                      order.role === (roleMode === "factory" ? "SUPPLIER" : "CUSTOMER")).length}
                    displayName={activeMarketplaceAccount?.displayName}
                    onNavigate={selectTab}
                  />
                ) : null}

                {activeTab === "discover" ? (
                  <section className="space-y-5" aria-label="Marketplace discovery">
                    <PageHeading
                      eyebrow={roleMode === "factory" ? "Factory discovery" : "Order discovery"}
                      title={roleMode === "factory" ? "Find a manufacturing partner" : "Discover brand requirements"}
                      description={roleMode === "factory"
                        ? "Compare published factory profiles and production capacity."
                        : "Review published brand requirements and request or accept listing terms."}
                      action={<Link href={createActionHref}><Button type="button">+ {createActionLabel}</Button></Link>}
                    />
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--erp-border)] bg-[var(--erp-surface)] p-3">
                      <div className="w-full sm:w-48">
                        <Input name="search" label="" aria-label="Search listings" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search listings" className="h-9 py-1 text-xs" />
                      </div>
                      <div className="w-full sm:w-40">
                        <Select name="location" label="" aria-label="Location" value={location} onChange={(event) => setLocation(event.target.value)} className="h-9 py-1 text-xs">
                          <option value="">All locations</option>
                          {locations.map((option) => <option key={option} value={option}>{option}</option>)}
                        </Select>
                      </div>
                      <div className="w-full sm:w-40">
                        <Select name="category" label="" aria-label="Product" value={category} onChange={(event) => setCategory(event.target.value)} className="h-9 py-1 text-xs">
                          <option value="">All products</option>
                          <option value="FINISHED_GOODS">Finished goods</option>
                          <option value="RAW_MATERIAL">Raw materials</option>
                          <option value="FACTORY_CAPACITY">Factory capacity</option>
                          <option value="SERVICE">Services</option>
                        </Select>
                      </div>
                      {roleMode === "factory" ? (
                        <div className="w-full sm:w-40">
                          <Input name="certification" label="" aria-label="Certification" value={certification} onChange={(event) => setCertification(event.target.value)} placeholder="Certification" className="h-9 py-1 text-xs" />
                        </div>
                      ) : null}
                      <div className="w-full sm:w-40">
                        <Select name="sort" label="" aria-label="Sort results" value={sort} onChange={(event) => setSort(event.target.value)} className="h-9 py-1 text-xs">
                          <option value="latest">Latest</option>
                          <option value="price-low">Price: low to high</option>
                          <option value="price-high">Price: high to low</option>
                          <option value="minimum-order">Minimum order</option>
                        </Select>
                      </div>
                      <Button type="button" variant="secondary" className="h-9" onClick={() => { setSearch(""); setCategory(""); setLocation(""); setCertification(""); setSort("latest"); }}>
                        Reset
                      </Button>
                      {roleMode === "factory" ? (
                        <Button type="button" variant="secondary" className="h-9" onClick={() => setCompareOpen(true)}>
                          Compare ({comparedListings.length}/3)
                        </Button>
                      ) : null}
                    </div>
                    {filteredListings.length ? (
                      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {roleMode === "factory"
                          ? factoryDirectoryListings.map((listing) => (
                            <FactoryDirectoryCard
                              key={listing.marketplaceAccountId}
                              workspaceId={workspaceId}
                              listing={listing}
                            />
                          ))
                          : filteredListings.map((listing) => (
                            <ListingCard
                              key={listing.id}
                              workspaceId={workspaceId}
                              listing={listing}
                              roleMode={roleMode}
                              compared={compareIds.includes(listing.id)}
                              onCompare={() => toggleCompare(listing.id)}
                              onProfile={() => setProfileListing(listing)}
                              onAction={() => setTermsListing(listing)}
                            />
                          ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={Search}
                        title={errors.some((error) => error.section === (roleMode === "factory" ? "Factory listings" : "Brand orders"))
                          ? "Marketplace listings are unavailable"
                          : "No matching Marketplace listings"}
                        message={errors.some((error) => error.section === (roleMode === "factory" ? "Factory listings" : "Brand orders"))
                          ? "The listing service could not load results. Refresh to try again."
                          : "Clear or broaden the current filters, or create a listing for other Marketplace members."}
                        action={<Button type="button" variant="secondary" onClick={() => { setSearch(""); setCategory(""); setLocation(""); setCertification(""); setSort("latest"); }}>Reset filters</Button>}
                      />
                    )}
                  </section>
                ) : null}

                {activeTab === "styles" ? (
                  <section className="space-y-5">
                    <PageHeading
                      eyebrow={roleMode === "order" ? "Factory products" : "Marketplace listings"}
                      title={roleMode === "order" ? "Factory Catalog" : "My Styles"}
                      description={roleMode === "order"
                        ? "Showcase products and styles your factory can produce."
                        : "Manage your brand styles and product requirements for factory production."}
                      action={<Link href={createActionHref}><Button type="button">+ {createActionLabel}</Button></Link>}
                    />
                    {roleMode === "order" ? factoryCatalogItems.length ? (
                      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {factoryCatalogItems.map((item) => {
                          const itemPath = `/workspace/${encodeURIComponent(workspaceId)}/marketplace/factory-catalog/${encodeURIComponent(item.id)}`;
                          const accountQuery = `marketplaceAccountId=${encodeURIComponent(activeMarketplaceAccount?.marketplaceAccountId ?? "")}`;
                          const detailHref = `${itemPath}?${accountQuery}`;
                          return (
                            <Card key={item.id} className="space-y-3 p-3">
                              <Link href={detailHref} className="block space-y-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--erp-brand)]">
                                <MarketplaceFactoryCatalogPhoto src={item.photoUrl} alt={item.styleName} />
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge>{item.gender}</Badge>
                                  <Badge>{item.category}</Badge>
                                </div>
                                <div>
                                  <h2 className="truncate text-sm font-semibold">{item.styleName}</h2>
                                  <p className="mt-1 truncate text-xs text-[var(--erp-muted)]">{item.subcategory}</p>
                                </div>
                              </Link>
                            </Card>
                          );
                        })}
                      </div>
                    ) : (
                      <EmptyState
                        icon={PackageCheck}
                        title={errors.some((error) => error.section === "Factory Catalog")
                          ? "Factory Catalog is unavailable"
                          : "No factory catalog products yet"}
                        message={errors.some((error) => error.section === "Factory Catalog")
                          ? "The catalog could not be loaded. Review the error above and try again."
                          : "Add a product or style your factory can produce to showcase it to buyers."}
                        action={<Link href={createActionHref}><Button type="button">+ {createActionLabel}</Button></Link>}
                      />
                    ) : ownedListings.length ? (
                      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {ownedListings.map((listing) => (
                          <ListingCard
                            key={listing.id}
                            listing={listing}
                            roleMode={roleMode}
                            owned
                            workspaceId={workspaceId}
                            marketplaceAccountId={activeMarketplaceAccount?.marketplaceAccountId ?? ""}
                          />
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={PackageCheck}
                        title="No Marketplace styles yet"
                        message="Create a style or product requirement for factories to produce."
                        action={<Link href={createActionHref}><Button type="button">+ {createActionLabel}</Button></Link>}
                      />
                    )}
                  </section>
                ) : null}

                {activeTab === "orders" ? (
                  <OrdersView
                    confirmations={roleQuotations}
                  />
                ) : null}

                {activeTab === "po" ? (
                  <PurchaseOrdersView
                    roleMode={roleMode}
                    purchaseOrders={purchaseOrders}
                  />
                ) : null}

                {activeTab === "profile" ? (
                  <ProfileView
                    profile={marketplaceAccountProfile}
                    ownedListings={ownedListings}
                    factoryCatalogItems={factoryCatalogItems}
                    factoryCapacityEntries={factoryCapacityEntries}
                    workspaceId={workspaceId}
                    marketplaceAccountId={activeMarketplaceAccount?.marketplaceAccountId ?? ""}
                    organizationId={organizationId}
                    profileError={errors.find((error) => error.section === "Workspace factory profile")?.message ?? null}
                    roleMode={roleMode}
                  />
                ) : null}
              </div>
            </div>
          </section>
        </div>
      </main>

      {accountOpen ? (
        <Modal open size="square" onClose={() => setAccountOpen(false)} ariaLabelledBy="marketplace-account-title">
          <div className="space-y-5 p-6">
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="erp-eyebrow">Signed-in account</p>
                <h2 id="marketplace-account-title" className="text-lg font-semibold">Marketplace account</h2>
              </div>
              <Button type="button" variant="ghost" onClick={() => setAccountOpen(false)} aria-label="Close account details"><X className="h-4 w-4" /></Button>
            </header>
            <Card className="space-y-3">
              <AccountField label="Name" value={displayName} />
              <AccountField label="Email" value={user.email || "Not available"} />
              <AccountField label="Active workspace" value={workspaceId} />
              <Link href={`/workspace/${encodeURIComponent(workspaceId)}/home`} className="inline-flex">
                <Button type="button" variant="secondary">Return to workspace</Button>
              </Link>
            </Card>
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--erp-muted)]">Marketplace accounts you can manage</h3>
              {marketplaceAccounts.length ? marketplaceAccounts.map((account) => (
                <Card key={account.marketplaceAccountId} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{account.displayName}</p>
                    <p className="mt-1 text-xs text-[var(--erp-muted)]">Active and verified Marketplace account</p>
                  </div>
                  {account.marketplaceAccountId === activeMarketplaceAccount?.marketplaceAccountId ? <Badge>Selected</Badge> : null}
                </Card>
              )) : (
                <p className="text-sm text-[var(--erp-muted)]">No Marketplace accounts are available for this user.</p>
              )}
            </section>
            <Link href="/sign-in" className="text-sm text-[var(--erp-muted)]">Authentication options</Link>
          </div>
        </Modal>
      ) : null}

      {profileListing ? (
        <Modal open size="rectangle" onClose={() => setProfileListing(null)} ariaLabelledBy="marketplace-listing-profile-title">
          <div className="flex h-full min-h-0 flex-col">
            <header className="flex items-start justify-between border-b border-[var(--erp-border)] p-6">
              <div>
                <p className="erp-eyebrow">Marketplace listing</p>
                <h2 id="marketplace-listing-profile-title" className="mt-1 text-lg font-semibold">{profileListing.title}</h2>
              </div>
              <Button type="button" variant="ghost" onClick={() => setProfileListing(null)} aria-label="Close listing details"><X className="h-4 w-4" /></Button>
            </header>
            <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-6 md:grid-cols-2">
              <Card>
                <h3 className="text-sm font-semibold">Listing details</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--erp-muted)]">{profileListing.description}</p>
                {profileListing.specifications ? <p className="mt-4 whitespace-pre-wrap border-t border-[var(--erp-border)] pt-4 text-sm leading-6 text-[var(--erp-muted)]">{profileListing.specifications}</p> : null}
              </Card>
              <Card>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <Metric label="Category" value={profileListing.category.replaceAll("_", " ")} />
                  <Metric label="Marketplace account" value={profileListing.displayName} />
                  <Metric label="Price" value={profileListing.price ? formatMoney(profileListing.price, profileListing.currency) : "On request"} />
                  <Metric label="Minimum order" value={profileListing.minimumOrderQuantity && profileListing.unit ? `${profileListing.minimumOrderQuantity} ${profileListing.unit}` : "Discuss"} />
                  <Metric label="Capacity month" value={profileListing.capacityMonth ?? "Not specified"} />
                  <Metric label="Available capacity" value={profileListing.capacityQuantity && profileListing.unit ? `${profileListing.capacityQuantity} ${profileListing.unit}` : "Not specified"} />
                  <Metric label="Location" value={listingLocation(profileListing) || "Not specified"} />
                  <Metric label="Status" value={profileListing.status} />
                </dl>
              </Card>
            </div>
            <footer className="flex justify-end border-t border-[var(--erp-border)] p-4">
              <Button type="button" onClick={() => { setTermsListing(profileListing); setProfileListing(null); }}>
                Request / Accept Listing Terms <ArrowUpRight className="h-4 w-4" />
              </Button>
            </footer>
          </div>
        </Modal>
      ) : null}

      {termsListing ? (
        <Modal open size="square" onClose={() => setTermsListing(null)} ariaLabelledBy="marketplace-terms-title">
          <div className="space-y-5 p-6">
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="erp-eyebrow">Marketplace acceptance</p>
                <h2 id="marketplace-terms-title" className="mt-1 text-lg font-semibold">{termsListing.title}</h2>
              </div>
              <Button type="button" variant="ghost" onClick={() => setTermsListing(null)} aria-label="Close listing terms"><X className="h-4 w-4" /></Button>
            </header>
            <ListingActionForm
              workspaceId={workspaceId}
              marketplaceAccountId={activeMarketplaceAccount?.marketplaceAccountId ?? ""}
              listingId={termsListing.id}
              suggestedQuantity={termsListing.minimumOrderQuantity}
              suggestedUnit={termsListing.unit}
              mode={roleMode}
              onClose={() => setTermsListing(null)}
            />
          </div>
        </Modal>
      ) : null}

      {compareOpen ? (
        <Modal open size="rectangle" onClose={() => setCompareOpen(false)} ariaLabelledBy="marketplace-compare-title">
          <div className="flex h-full min-h-0 flex-col">
            <header className="flex items-start justify-between border-b border-[var(--erp-border)] p-6">
              <div>
                <p className="erp-eyebrow">Factory evaluation</p>
                <h2 id="marketplace-compare-title" className="mt-1 text-lg font-semibold">Compare factories ({comparedListings.length}/3)</h2>
              </div>
              <Button type="button" variant="ghost" onClick={() => setCompareOpen(false)} aria-label="Close comparison"><X className="h-4 w-4" /></Button>
            </header>
            <div className="min-h-0 overflow-auto p-6">
              {comparedListings.length ? (
                <table className="w-full min-w-[48rem] border-collapse text-sm">
                  <thead><tr className="border-b border-[var(--erp-border)]"><th className="p-3 text-left">Metric</th>{comparedListings.map((listing) => <th key={listing.id} className="p-3 text-left">{listing.title}</th>)}</tr></thead>
                  <tbody>
                    <ComparisonRow label="Category" listings={comparedListings} value={(listing) => listing.category.replaceAll("_", " ")} />
                    <ComparisonRow label="Price" listings={comparedListings} value={(listing) => listing.price ? formatMoney(listing.price, listing.currency) : "On request"} />
                    <ComparisonRow label="Minimum order" listings={comparedListings} value={(listing) => listing.minimumOrderQuantity && listing.unit ? `${listing.minimumOrderQuantity} ${listing.unit}` : "Discuss"} />
                    <ComparisonRow label="Open capacity" listings={comparedListings} value={(listing) => listing.capacityQuantity && listing.unit ? `${listing.capacityQuantity} ${listing.unit}` : "Not specified"} />
                  </tbody>
                </table>
              ) : <EmptyState icon={SlidersHorizontal} title="Choose factories to compare" message="Select up to three factory listings from Discover." />}
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}

function DashboardView({
  roleMode,
  factoryCount,
  brandCount,
  styleCount,
  quotationCount,
  confirmationCount,
  purchaseOrderCount,
  displayName,
  onNavigate,
}: {
  roleMode: RoleMode;
  factoryCount: number;
  brandCount: number;
  styleCount: number;
  quotationCount: number;
  confirmationCount: number;
  purchaseOrderCount: number;
  displayName?: string;
  onNavigate: (tab: MarketplaceTab) => void;
}) {
  return (
    <section className="space-y-5" aria-label="Marketplace dashboard">
      <PageHeading
        eyebrow={roleMode === "factory" ? "Factory workspace" : "Brand workspace"}
        title={roleMode === "factory" ? "Marketplace overview" : "Order opportunities"}
        description={displayName ? `Working as ${displayName}.` : "Select an authorized Marketplace account to manage records."}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={roleMode === "factory" ? "Factory listings" : "Brand orders"} value={String(roleMode === "factory" ? factoryCount : brandCount)} icon={Building2} />
        <Kpi label={roleMode === "order" ? "Factory catalog" : "My styles"} value={String(styleCount)} icon={PackageCheck} onClick={() => onNavigate("styles")} />
        <Kpi label="Quotations" value={String(quotationCount)} icon={ShoppingBag} onClick={() => onNavigate("orders")} />
        <Kpi label="Purchase orders" value={String(purchaseOrderCount)} icon={ClipboardList} onClick={() => onNavigate("po")} />
      </div>
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">Keep Marketplace activity moving</h2>
          <p className="mt-1 text-sm text-[var(--erp-muted)]">{confirmationCount} sales confirmations are available across your Marketplace transactions.</p>
        </div>
        <Button type="button" variant="secondary" onClick={() => onNavigate("discover")}>Browse Marketplace <ArrowUpRight className="h-4 w-4" /></Button>
      </Card>
    </section>
  );
}

function OrdersView({
  confirmations,
}: {
  confirmations: MarketplaceConfirmationView[];
}) {
  return (
    <section className="space-y-5">
      <PageHeading eyebrow="Marketplace" title="Quotation" />
      {confirmations.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {confirmations.map((quotation) => (
            <Card key={`${quotation.role}-${quotation.id}`} className="p-3">
              <p className="erp-eyebrow">Quotation No.</p>
              <p className="mt-1 truncate text-sm font-semibold tabular-nums">{quotation.confirmationNumber}</p>
            </Card>
          ))}
        </div>
      ) : <InlineEmpty message="No factory quotations available." />}
    </section>
  );
}

function PurchaseOrdersView({
  roleMode,
  purchaseOrders,
}: {
  roleMode: RoleMode;
  purchaseOrders: MarketplacePurchaseOrderView[];
}) {
  const relevantRole = roleMode === "factory" ? "SUPPLIER" : "CUSTOMER";
  const approvedPurchaseOrders = purchaseOrders.filter((order) =>
    order.role === relevantRole
    && order.confirmationStatus === "ACCEPTED"
    && order.status !== "CANCELLED");

  return (
    <section className="space-y-5">
      <PageHeading eyebrow="Marketplace" title="Approved POs" />
      {approvedPurchaseOrders.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {approvedPurchaseOrders.map((order) => (
            <Card key={`${order.role}-${order.id}`} className="p-3">
              <p className="erp-eyebrow">PO No.</p>
              <p className="mt-1 truncate text-sm font-semibold tabular-nums">{order.purchaseOrderNumber}</p>
            </Card>
          ))}
        </div>
      ) : <InlineEmpty message="No approved Marketplace POs available." />}
    </section>
  );
}

function ProfileView({
  profile,
  ownedListings,
  factoryCatalogItems,
  factoryCapacityEntries,
  workspaceId,
  marketplaceAccountId,
  organizationId,
  profileError,
  roleMode,
}: {
  profile: MarketplaceAccountProfileView | null;
  ownedListings: MarketplaceListingView[];
  factoryCatalogItems: MarketplaceFactoryCatalogItemView[];
  factoryCapacityEntries: MarketplaceFactoryCapacityEntryView[];
  workspaceId: string;
  marketplaceAccountId: string;
  organizationId: string | null;
  profileError: string | null;
  roleMode: RoleMode;
}) {
  const [selectedTab, setSelectedTab] = useState("");
  const factoryTabs = [
    { value: "factory-details", label: "Factory Details" },
    { value: "address-gst", label: "Address & GST" },
    { value: "factory-products", label: "Products" },
    { value: "certifications", label: "Certifications" },
    { value: "manpower", label: "Manpower" },
    { value: "capacity", label: "Capacity" },
    { value: "specialized-in", label: "Specialized In" },
  ];
  const brandTabs = [
    { value: "brand-name", label: "Brand Name" },
    { value: "brand-address", label: "Address" },
    { value: "brand-products", label: "Products" },
    { value: "company-profile", label: "Company Profile" },
  ];
  const tabs = roleMode === "order" ? factoryTabs : brandTabs;
  const activeTab = tabs.some((tab) => tab.value === selectedTab)
    ? selectedTab
    : tabs[0].value;
  const publishedListings = ownedListings.filter((listing) => listing.status === "PUBLISHED");
  const brandName = publishedListings.find((listing) => listing.brandName)?.brandName
    ?? profile?.displayName
    ?? "Not provided";
  const address = profile
    ? [
      profile.addressLine1,
      profile.addressLine2,
      profile.city,
      profile.state,
      profile.pinCode,
      profile.country,
    ].filter(Boolean).join(", ") || "Not provided"
    : "Not available";
  return (
    <section className="space-y-5">
      <PageHeading
        eyebrow="Profile"
        title={roleMode === "order" ? "Factory Profile" : "Brand Profile"}
      />
      <Tabs
        tabs={tabs}
        value={activeTab}
        onChange={setSelectedTab}
        ariaLabel={roleMode === "order" ? "Factory profile sections" : "Brand profile sections"}
        scrollable
        compact
      />
      <div role="tabpanel" className="min-w-0">
        {roleMode === "order" && organizationId && !marketplaceAccountId ? (
          profileError ? (
            <Card role="alert" className="space-y-2">
              <h3 className="text-sm font-semibold">Workspace factory profile unavailable</h3>
              <p className="text-sm text-[var(--erp-muted)]">{profileError}</p>
            </Card>
          ) : (
            <ConnectMarketplaceFactoryProfile
              workspaceId={workspaceId}
              organizationId={organizationId}
              profile={profile}
            />
          )
        ) : !profile ? (
          <InlineEmpty message="Marketplace profile details are not available yet." />
        ) : roleMode === "order" ? (
          activeTab === "factory-details" ? (
            <MarketplaceFactoryProfileEditor
              workspaceId={workspaceId}
              organizationId={organizationId ?? undefined}
              marketplaceAccountId={marketplaceAccountId}
              profile={profile}
              section="FACTORY_DETAILS"
              capacityEntries={factoryCapacityEntries}
            />
          ) : activeTab === "address-gst" ? (
            <MarketplaceFactoryProfileEditor
              workspaceId={workspaceId}
              organizationId={organizationId ?? undefined}
              marketplaceAccountId={marketplaceAccountId}
              profile={profile}
              section="ADDRESS_GST"
              capacityEntries={factoryCapacityEntries}
            />
          ) : activeTab === "factory-products" ? (
            <ProfileCatalogProducts
              workspaceId={workspaceId}
              marketplaceAccountId={marketplaceAccountId}
              organizationId={organizationId}
              items={factoryCatalogItems}
            />
          ) : activeTab === "certifications" ? (
            <MarketplaceFactoryProfileEditor
              workspaceId={workspaceId}
              organizationId={organizationId ?? undefined}
              marketplaceAccountId={marketplaceAccountId}
              profile={profile}
              section="CERTIFICATIONS"
              capacityEntries={factoryCapacityEntries}
            />
          ) : activeTab === "manpower" ? (
            <MarketplaceFactoryProfileEditor
              workspaceId={workspaceId}
              organizationId={organizationId ?? undefined}
              marketplaceAccountId={marketplaceAccountId}
              profile={profile}
              section="MANPOWER"
              capacityEntries={factoryCapacityEntries}
            />
          ) : activeTab === "capacity" ? (
            <MarketplaceFactoryProfileEditor
              workspaceId={workspaceId}
              organizationId={organizationId ?? undefined}
              marketplaceAccountId={marketplaceAccountId}
              profile={profile}
              section="CAPACITY"
              capacityEntries={factoryCapacityEntries}
            />
          ) : (
            <MarketplaceFactoryProfileEditor
              workspaceId={workspaceId}
              organizationId={organizationId ?? undefined}
              marketplaceAccountId={marketplaceAccountId}
              profile={profile}
              section="SPECIALIZED_IN"
              capacityEntries={factoryCapacityEntries}
            />
          )
        ) : activeTab === "brand-name" ? (
          <Card>
            <AccountField label="Brand name" value={brandName} />
          </Card>
        ) : activeTab === "brand-address" ? (
          <Card>
            <AccountField label="Address" value={address} />
          </Card>
        ) : activeTab === "brand-products" ? (
          <ProfileProducts listings={publishedListings} />
        ) : (
          <Card className="space-y-4">
            <AccountField label="Company" value={profile.displayName} />
            <AccountField label="Email" value={profile.accountEmail || "Not provided"} />
            <AccountField label="Phone" value={profile.mobileNumber || "Not provided"} />
            <InlineEmpty message="A separate Marketplace company profile description is not stored." />
          </Card>
        )}
      </div>
    </section>
  );
}

function ConnectMarketplaceFactoryProfile({
  workspaceId,
  organizationId,
  profile,
}: {
  workspaceId: string;
  organizationId: string;
  profile: MarketplaceAccountProfileView | null;
}) {
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(
    connectMarketplaceFactoryProfileAction.bind(null, workspaceId),
    {},
  );

  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold">Use the Workspace organization profile</h3>
        <p className="mt-1 text-sm text-[var(--erp-muted)]">
          Marketplace factory details, address, GST, email, and phone will use the same Workspace profile.
          Certifications, products, specializations, and capacity stay in Marketplace.
        </p>
      </div>
      {profile ? (
        <dl className="grid gap-3 sm:grid-cols-2">
          <AccountField label="Organization" value={profile.displayName} />
          <AccountField label="Email" value={profile.accountEmail || "Not provided"} />
          <AccountField label="Phone" value={profile.mobileNumber || "Not provided"} />
          <AccountField label="GST number" value={profile.gstNumber || "Not provided"} />
        </dl>
      ) : null}
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="organizationId" value={organizationId} />
        {state.error ? <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p> : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Connecting..." : "Connect Workspace profile"}
        </Button>
      </form>
    </Card>
  );
}

function ProfileProducts({ listings }: { listings: MarketplaceListingView[] }) {
  if (!listings.length) return <InlineEmpty message="No Marketplace products have been published." />;

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {listings.map((listing) => (
        <Card key={listing.id} className="p-3">
          <p className="text-sm font-semibold">{listing.title}</p>
          <p className="mt-1 text-xs text-[var(--erp-muted)]">{listing.category.replaceAll("_", " ")}</p>
        </Card>
      ))}
    </div>
  );
}

function ProfileCatalogProducts({
  workspaceId,
  marketplaceAccountId,
  organizationId,
  items,
}: {
  workspaceId: string;
  marketplaceAccountId: string;
  organizationId: string | null;
  items: MarketplaceFactoryCatalogItemView[];
}) {
  const accountQuery = new URLSearchParams({ marketplaceAccountId });
  if (organizationId) accountQuery.set("organizationId", organizationId);
  const query = accountQuery.toString();

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--erp-muted)]">Manage products in the factory catalog.</p>
        <Link href={`/workspace/${encodeURIComponent(workspaceId)}/marketplace/factory-catalog/create?${query}`}>
          <Button type="button">Add product</Button>
        </Link>
      </header>
      {items.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const detailHref = `/workspace/${encodeURIComponent(workspaceId)}/marketplace/factory-catalog/${encodeURIComponent(item.id)}?${query}`;
            return (
              <Link key={item.id} href={detailHref}>
                <Card className="space-y-3 p-3">
                  <MarketplaceFactoryCatalogPhoto src={item.photoUrl} alt={item.styleName} />
                  <p className="text-sm font-semibold">{item.styleName}</p>
                  <p className="text-xs text-[var(--erp-muted)]">{item.category} / {item.subcategory} / {item.gender}</p>
                  <span className="text-xs font-semibold text-[var(--erp-brand)]">View / edit</span>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : <InlineEmpty message="No Factory Catalog products have been added." />}
    </section>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="erp-eyebrow">{eyebrow}</p>
        <h1 className="erp-page-heading">{title}</h1>
        {description ? <p className="mt-2 max-w-3xl text-sm text-[var(--erp-muted)]">{description}</p> : null}
      </div>
      {action}
    </header>
  );
}

function Kpi({ label, value, icon: Icon, onClick }: { label: string; value: string; icon: ComponentType<{ className?: string }>; onClick?: () => void }) {
  const content = (
    <Card className="flex items-start justify-between gap-3 transition-colors hover:border-[var(--erp-border)]">
      <div>
        <p className="text-xs font-medium text-[var(--erp-muted)]">{label}</p>
        <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
      </div>
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--erp-border)]">
        <Icon className="h-4 w-4" />
      </div>
    </Card>
  );
  return onClick ? <Button type="button" variant="ghost" onClick={onClick} className="h-auto w-full p-0 text-left">{content}</Button> : content;
}

function FactoryDirectoryCard({
  workspaceId,
  listing,
}: {
  workspaceId: string;
  listing: MarketplaceListingView;
}) {
  const detailHref = `/workspace/${encodeURIComponent(workspaceId)}/marketplace/listings/${encodeURIComponent(listing.id)}?tab=discover&mode=factory`;
  const location = listingLocation(listing);

  return (
    <Link href={detailHref} className="block h-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--erp-brand)]">
      <Card className="flex h-full flex-col gap-3 transition-colors hover:border-[var(--erp-border)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge>Verified factory</Badge>
          {location ? <span className="text-xs text-[var(--erp-muted)]">{location}</span> : null}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold">{listing.displayName}</h2>
          <p className="mt-1 line-clamp-2 text-sm text-[var(--erp-muted)]">{listing.title}</p>
        </div>
        <span className="flex items-center gap-1 border-t border-[var(--erp-border)] pt-3 text-sm font-medium text-[var(--erp-brand)]">
          View factory profile and catalog
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </Card>
    </Link>
  );
}

function ListingCard({
  listing,
  roleMode,
  compared = false,
  onCompare,
  onProfile,
  onAction,
  owned = false,
  workspaceId = "",
  marketplaceAccountId = "",
}: {
  listing: MarketplaceListingView;
  roleMode: RoleMode;
  compared?: boolean;
  onCompare?: () => void;
  onProfile?: () => void;
  onAction?: () => void;
  owned?: boolean;
  workspaceId?: string;
  marketplaceAccountId?: string;
}) {
  const location = listingLocation(listing);
  const detailHref = `/workspace/${encodeURIComponent(workspaceId)}/marketplace/listings/${encodeURIComponent(listing.id)}?tab=my-listings&mode=${roleMode}${marketplaceAccountId ? `&marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}` : ""}`;
  return (
    <Card className="flex h-full flex-col transition-colors hover:border-[var(--erp-border)]">
      <div className="flex items-start justify-between gap-3">
        <Badge>{listing.category.replaceAll("_", " ")}</Badge>
        <Badge>{listing.status}</Badge>
      </div>
      <h2 className="mt-3 text-[15px] font-semibold tracking-tight">{listing.title}</h2>
      <p className="mt-1 text-xs text-[var(--erp-muted)]">{listing.displayName}{location ? ` · ${location}` : ""}</p>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--erp-muted)]">{listing.description}</p>
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--erp-border)] pt-4 sm:grid-cols-3">
        <Metric label="Price" value={listing.price ? formatMoney(listing.price, listing.currency) : "On request"} />
        <Metric label="Minimum" value={listing.minimumOrderQuantity && listing.unit ? `${listing.minimumOrderQuantity} ${listing.unit}` : "Discuss"} />
        <Metric label="Capacity" value={listing.capacityQuantity && listing.unit ? `${listing.capacityQuantity} ${listing.unit}` : "Not specified"} />
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        {roleMode === "factory" && !owned && onCompare ? (
          <Button type="button" variant={compared ? "primary" : "secondary"} onClick={onCompare} aria-label={`${compared ? "Remove from" : "Add to"} comparison`}>
            {compared ? <CheckCircle2 className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
          </Button>
        ) : null}
        {owned ? (
          <>
            <Link href={detailHref} className="flex-1"><Button type="button" variant="secondary" className="w-full">View details</Button></Link>
            {listing.status === "PUBLISHED" && marketplaceAccountId ? <MarketplaceLifecycleAction workspaceId={workspaceId} marketplaceAccountId={marketplaceAccountId} recordId={listing.id} mode={roleMode} /> : null}
          </>
        ) : (
          <>
            {onProfile ? <Button type="button" variant="secondary" className="flex-1" onClick={onProfile}>View profile</Button> : null}
            {onAction ? <Button type="button" className="flex-1" onClick={onAction}>Request / Accept Listing Terms</Button> : null}
          </>
        )}
      </div>
    </Card>
  );
}

function ListingActionForm({
  workspaceId,
  marketplaceAccountId,
  listingId,
  suggestedQuantity,
  suggestedUnit,
  mode,
  onClose,
}: {
  workspaceId: string;
  marketplaceAccountId: string;
  listingId: string;
  suggestedQuantity: string | null;
  suggestedUnit: string | null;
  mode: RoleMode;
  onClose: () => void;
}) {
  return (
    <form action={`/workspace/${encodeURIComponent(workspaceId)}/marketplace/listings/${encodeURIComponent(listingId)}`} method="get" className="space-y-4">
      <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="tab" value="discover" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="quantity" label="Quantity" type="number" min="0.001" step="0.001" defaultValue={suggestedQuantity ?? ""} required />
        <Input name="unit" label="Quantity unit" defaultValue={suggestedUnit ?? ""} required />
      </div>
      <div className="rounded-lg border border-[var(--erp-border)] p-4 text-sm text-[var(--erp-muted)]">
        Continue to submit listing acceptance terms. This step does not create a Marketplace inquiry or RFQ.
      </div>
      <div className="flex justify-end gap-2 border-t border-[var(--erp-border)] pt-4">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit">Continue to Request / Accept Listing Terms <ArrowUpRight className="h-4 w-4" /></Button>
      </div>
    </form>
  );
}

function ComparisonRow({ label, listings, value }: { label: string; listings: MarketplaceListingView[]; value: (listing: MarketplaceListingView) => string }) {
  return (
    <tr className="border-b border-[var(--erp-border)] last:border-0">
      <td className="p-3 font-medium text-[var(--erp-muted)]">{label}</td>
      {listings.map((listing) => <td key={listing.id} className="p-3 tabular-nums">{value(listing)}</td>)}
    </tr>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--erp-border)] p-3">
      <dt className="text-[11px] uppercase tracking-[0.06em] text-[var(--erp-muted)]">{label}</dt>
      <dd className="mt-1 text-sm font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function InlineEmpty({ message }: { message: string }) {
  return <p className="rounded-lg border border-dashed border-[var(--erp-border)] px-4 py-5 text-sm text-[var(--erp-muted)]">{message}</p>;
}

function EmptyState({ icon: Icon, title, message, action }: { icon: ComponentType<{ className?: string }>; title: string; message: string; action?: ReactNode }) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--erp-border)]">
        <Icon className="h-5 w-5 text-[var(--erp-muted)]" />
      </div>
      <h2 className="mt-3 text-base font-semibold">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-[var(--erp-muted)]">{message}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </Card>
  );
}

function AccountField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--erp-muted)]">{label}</p>
      <p className="mt-1 break-all text-sm font-medium">{value}</p>
    </div>
  );
}
