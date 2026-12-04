import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, MapPin, PackageCheck } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import styles from "./marketplace-public-theme.module.css";
import MarketplaceBrandProfileTabs from "./marketplace-brand-profile-tabs";
import type { getPublicMarketplaceBrandProfile } from "@/lib/services/marketplace/marketplace-service";
import { formatMarketplaceCategory, formatMarketplaceLocation } from "./marketplace-types";

type BrandProfile = NonNullable<Awaited<ReturnType<typeof getPublicMarketplaceBrandProfile>>>;

function titleCase(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase());
}

function sentenceCase(value: string) {
  const text = value.trim().toLocaleLowerCase();
  return text ? text[0].toLocaleUpperCase() + text.slice(1) : "";
}

function quantity(value: string | null, unit: string | null) {
  if (!value) return "To be agreed";
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 }).format(Number(value))}${unit ? ` ${unit}` : ""}`;
}

export function MarketplaceBrandProfileHeaderAction({ dashboardHref }: { dashboardHref: string | null }) {
  return dashboardHref ? (
    <Link href={dashboardHref} className="marketplace-profile-signin rounded-xl px-4 py-2 text-sm font-semibold">Dashboard</Link>
  ) : (
    <Link href="/login?redirect=%2Fmarketplace" className="marketplace-profile-signin rounded-xl px-4 py-2 text-sm font-semibold">Sign in</Link>
  );
}

export default function MarketplaceBrandProfilePage({
  profile,
  dashboardHref,
}: {
  profile: BrandProfile;
  dashboardHref: string | null;
}) {
  const name = titleCase(profile.account.displayName);
  const location = formatMarketplaceLocation(profile.city, profile.state, profile.country);
  const openOrders = [...profile.requirements, ...profile.listings];
  const categories = [...new Set(openOrders.map((order) => order.category))];

  return (
    <div data-marketplace-theme="atelier-gold" className={`${styles.themeScope} ${styles.pageRoot} marketplace-root`}>
      <header className="marketplace-header">
        <div className="marketplace-detail-navbar mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/marketplace" className="marketplace-brand flex items-center gap-3 rounded-lg">
            <span className="marketplace-brand-mark flex h-10 w-10 items-center justify-center rounded-2xl"><Building2 className="h-5 w-5" aria-hidden="true" /></span>
            <span className="leading-tight">
              <span className="marketplace-brand-name block text-sm font-bold">Credence Craft</span>
              <span className="marketplace-muted block text-xs">Apparel Marketplace</span>
            </span>
          </Link>
          <MarketplaceBrandProfileHeaderAction dashboardHref={dashboardHref} />
        </div>
      </header>

      <main className="marketplace-profile-main mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link href="/marketplace?mode=order" className="marketplace-back-link inline-flex items-center gap-2 rounded-xl px-3 py-2 font-semibold">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Marketplace
            </Link>
            <span aria-hidden="true" className="marketplace-muted">/</span>
            <Link href="/marketplace?mode=order" className="marketplace-link font-medium">Orders</Link>
            <span aria-hidden="true" className="marketplace-muted">/</span>
            <span aria-current="page" className="marketplace-muted">{name}</span>
          </div>
        </nav>

        <MarketplaceBrandProfileTabs
          brandProfile={(
            <div className="space-y-6">
              <section className="marketplace-factory-hero rounded-[1.75rem] p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                  <div aria-hidden="true" className="marketplace-medallion marketplace-factory-monogram flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl text-2xl font-bold">
                    {name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "BR"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="marketplace-eyebrow">Brand profile</p>
                      <Badge className="marketplace-badge marketplace-badge--verified"><BadgeCheck className="mr-1 h-4 w-4" aria-hidden="true" />Verified brand</Badge>
                    </div>
                    <h1 className="marketplace-display-heading mt-3">{name}</h1>
                    {location ? <p className="marketplace-muted mt-3 flex items-center gap-2 text-sm"><MapPin className="h-4 w-4" aria-hidden="true" />{location}</p> : null}
                    {profile.account.specializations ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {profile.account.specializations.split(/[,;\n]/).map((tag) => tag.trim()).filter(Boolean).map((tag) => (
                          <Badge key={tag} className="marketplace-badge">{titleCase(tag)}</Badge>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
                <dl className="marketplace-profile-metrics mt-8 grid gap-3 sm:grid-cols-2">
                  <div className="marketplace-profile-metric rounded-2xl p-4">
                    <dt className="marketplace-muted flex items-center gap-2 text-xs"><PackageCheck className="h-4 w-4" aria-hidden="true" />Open sourcing orders</dt>
                    <dd className="marketplace-text mt-2 text-xl font-semibold">{openOrders.length}</dd>
                  </div>
                  <div className="marketplace-profile-metric rounded-2xl p-4">
                    <dt className="marketplace-muted text-xs">Product categories</dt>
                    <dd className="marketplace-text mt-2 text-xl font-semibold">{categories.length || "Not listed"}</dd>
                  </div>
                </dl>
              </section>
              <Card className="marketplace-profile-panel space-y-4 p-6">
                <div>
                  <p className="marketplace-eyebrow">About the brand</p>
                  <h2 className="marketplace-section-heading mt-2 text-2xl">{name}</h2>
                </div>
                <p className="marketplace-muted whitespace-pre-wrap text-sm leading-7">
                  {profile.account.companyProfile
                    ? sentenceCase(profile.account.companyProfile)
                    : "This verified apparel brand is sourcing through Credence Craft Marketplace."}
                </p>
              </Card>
            </div>
          )}
          orders={(
            <section aria-labelledby="brand-open-orders-heading" className="space-y-4">
              <div>
                <p className="marketplace-eyebrow">Current demand</p>
                <h2 id="brand-open-orders-heading" className="marketplace-section-heading mt-2 text-2xl">Open sourcing orders</h2>
              </div>
              {openOrders.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {openOrders.map((order) => (
                    <Card key={`${order.targetType}-${order.id}`} className="marketplace-card flex h-full flex-col gap-4 p-5">
                      <div className="flex flex-wrap gap-2">
                        <Badge className="marketplace-badge marketplace-badge--verified">Open</Badge>
                        <Badge className="marketplace-badge">{formatMarketplaceCategory(order.category)}</Badge>
                      </div>
                      <div>
                        <h3 className="marketplace-subheading">{titleCase(order.title)}</h3>
                        <p className="marketplace-muted mt-2 line-clamp-3 text-sm leading-6">{sentenceCase(order.description)}</p>
                      </div>
                      <dl className="marketplace-order-specifications grid grid-cols-2 gap-3 rounded-xl p-3 text-sm">
                        <div><dt className="marketplace-muted text-xs">Quantity</dt><dd className="marketplace-text mt-1 font-semibold">{quantity(order.minimumOrderQuantity, order.unit)}</dd></div>
                        <div><dt className="marketplace-muted text-xs">Delivery</dt><dd className="marketplace-text mt-1 font-semibold">{order.targetDate ?? "To be agreed"}</dd></div>
                      </dl>
                      <Link href={`/marketplace/orders/${encodeURIComponent(order.id)}`} className="marketplace-button marketplace-button--outline marketplace-card-link mt-auto w-full">
                        View order & submit proposal
                      </Link>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="marketplace-profile-panel p-6">
                  <p className="marketplace-muted text-sm">This brand has no open sourcing orders at the moment.</p>
                </Card>
              )}
            </section>
          )}
          productCategories={(
            <Card className="marketplace-profile-panel space-y-4 p-6">
              <div>
                <p className="marketplace-eyebrow">Sourcing categories</p>
                <h2 className="marketplace-section-heading mt-2 text-2xl">What they are buying</h2>
              </div>
              {categories.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => <Badge key={category} className="marketplace-badge">{formatMarketplaceCategory(category)}</Badge>)}
                </div>
              ) : <p className="marketplace-muted text-sm">No active categories are listed.</p>}
              <Link href="/marketplace?mode=order" className="marketplace-button marketplace-button--secondary marketplace-card-link w-full">
                Browse all orders
              </Link>
            </Card>
          )}
          paymentTerms={(
            <Card className="marketplace-profile-panel space-y-4 p-6">
              <div>
                <p className="marketplace-eyebrow">Commercial information</p>
                <h2 className="marketplace-section-heading mt-2 text-2xl">Payment Terms</h2>
              </div>
              <p className="marketplace-muted text-sm leading-7">
                Payment terms are agreed with the brand for each order. No payment terms are published on this brand profile.
              </p>
            </Card>
          )}
        />
      </main>
    </div>
  );
}
