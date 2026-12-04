import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, MapPin, PackageCheck, Scissors, Users } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import FactoryProfileActions from "./factory-profile-actions";
import FactoryCapacityAvailability from "./factory-capacity-availability";
import FactoryProfileTabs from "./factory-profile-tabs";
import MarketplacePublicCatalogPhoto from "./marketplace-public-catalog-photo";
import styles from "./marketplace-public-theme.module.css";
import {
  createMarketplaceFactorySlug,
  formatMarketplaceCategory,
  formatMarketplaceLocation,
} from "./marketplace-types";
import type { PublicMarketplaceAccountOption } from "./marketplace-types";
import type { getPublicMarketplaceFactoryProfile } from "@/lib/services/marketplace/marketplace-service";
import FactoryProfileSignInDialog from "./factory-profile-sign-in-dialog";

type FactoryProfile = NonNullable<Awaited<ReturnType<typeof getPublicMarketplaceFactoryProfile>>>;

function titleCase(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase());
}

function sentenceCase(value: string) {
  const text = value.trim().toLocaleLowerCase();
  return text ? text[0].toLocaleUpperCase() + text.slice(1) : "";
}

function formatQuantity(value: string | null, unit: string | null) {
  if (!value) return "Not listed";
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 }).format(Number(value))}${unit ? ` ${unit}` : ""}`;
}

function tags(value: string | null) {
  return [...new Set((value ?? "").split(/[,;\n]/).map((tag) => tag.trim()).filter(Boolean))];
}

function monthLabel(value: string | null) {
  if (!value) return "Published listing capacity";
  const date = new Date(`${value}-01T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

export default function FactoryProfilePage({
  profile,
  authenticated = false,
  accounts = [],
  setupHref = "/login",
  resumeInquiry = false,
  resumeCapacityMonth = null,
}: {
  profile: FactoryProfile;
  authenticated?: boolean;
  accounts?: PublicMarketplaceAccountOption[];
  setupHref?: string;
  resumeInquiry?: boolean;
  resumeCapacityMonth?: string | null;
}) {
  const name = titleCase(profile.account.displayName);
  const location = formatMarketplaceLocation(profile.city, profile.state, profile.country);
  const certifications = tags(profile.account.certifications);
  const specializations = tags(profile.account.specializations);
  const factorySlug = createMarketplaceFactorySlug(profile.account.displayName, profile.id);
  const minimumOrder = profile.listings
    .map((listing) => ({ listing, value: Number(listing.minimumOrderQuantity ?? Number.MAX_SAFE_INTEGER) }))
    .sort((left, right) => left.value - right.value)[0];
  const nextCapacity = profile.capacity[0];

  return (
    <div data-marketplace-theme="atelier-gold" className={`${styles.themeScope} ${styles.pageRoot} marketplace-root`}>
      <header className="marketplace-header">
        <div className="marketplace-detail-navbar mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/marketplace" className="marketplace-brand flex items-center gap-3 rounded-lg">
            <span className="marketplace-brand-mark flex h-10 w-10 items-center justify-center rounded-2xl">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="marketplace-brand-name block text-sm font-bold">Credence Craft</span>
              <span className="marketplace-muted block text-xs">Apparel Marketplace</span>
            </span>
          </Link>
          <FactoryProfileSignInDialog />
        </div>
      </header>

      <main className="marketplace-profile-main mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="marketplace-profile-breadcrumb flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link href="/marketplace?mode=factory" className="marketplace-back-link inline-flex items-center gap-2 rounded-xl px-3 py-2 font-semibold">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Marketplace
            </Link>
            <span aria-hidden="true" className="marketplace-muted">/</span>
            <Link href="/marketplace?mode=factory" className="marketplace-link font-medium">Factories</Link>
            <span aria-hidden="true" className="marketplace-muted">/</span>
            <span aria-current="page" className="marketplace-muted">{name}</span>
          </div>
          <FactoryProfileActions factoryId={profile.id} />
        </nav>

        <FactoryProfileTabs
          factoryDetails={(
            <>
                <section className="marketplace-factory-hero rounded-[1.75rem] p-6 sm:p-8">
                  <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                      <div aria-hidden="true" className="marketplace-medallion marketplace-factory-monogram flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl text-2xl font-bold">
                        {name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "FC"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="marketplace-eyebrow">Factory profile</p>
                          <Badge className="marketplace-badge marketplace-badge--verified">
                            <BadgeCheck className="mr-1 h-4 w-4" aria-hidden="true" />
                            Verified manufacturer
                          </Badge>
                        </div>
                        <h1 className="marketplace-display-heading mt-3">{name}</h1>
                        <p className="marketplace-muted mt-3 flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {location || "Location not listed"}
                        </p>
                      </div>
                    </div>

                    <dl className="marketplace-profile-metrics grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      <div className="marketplace-profile-metric rounded-2xl p-4">
                        <dt className="marketplace-muted flex items-center gap-2 text-xs"><Scissors className="h-4 w-4" aria-hidden="true" />Production lines</dt>
                        <dd className="marketplace-text mt-2 text-xl font-semibold">{profile.account.productionLines ?? "Not listed"}</dd>
                      </div>
                      <div className="marketplace-profile-metric rounded-2xl p-4">
                        <dt className="marketplace-muted flex items-center gap-2 text-xs"><Users className="h-4 w-4" aria-hidden="true" />Total manpower</dt>
                        <dd className="marketplace-text mt-2 text-xl font-semibold">{profile.account.totalManpower ?? "Not listed"}</dd>
                      </div>
                      <div className="marketplace-profile-metric rounded-2xl p-4">
                        <dt className="marketplace-muted flex items-center gap-2 text-xs"><PackageCheck className="h-4 w-4" aria-hidden="true" />Minimum order</dt>
                        <dd className="marketplace-text mt-2 text-xl font-semibold">
                          {minimumOrder && minimumOrder.value !== Number.MAX_SAFE_INTEGER
                            ? formatQuantity(minimumOrder.listing.minimumOrderQuantity, minimumOrder.listing.unit)
                            : "Discuss with factory"}
                        </dd>
                      </div>
                      <div className="marketplace-profile-metric marketplace-profile-metric--capacity rounded-2xl p-4">
                        <dt className="marketplace-muted text-xs">Available monthly capacity</dt>
                        <dd className="marketplace-capacity-value mt-2 text-xl font-semibold">
                          {nextCapacity ? formatQuantity(nextCapacity.availableCapacity, nextCapacity.unit) : "Contact for availability"}
                        </dd>
                        {nextCapacity ? <dd className="marketplace-muted mt-1 text-xs">{monthLabel(nextCapacity.month)}</dd> : null}
                      </div>
                    </dl>
                  </div>
                </section>
                <Card className="marketplace-profile-panel space-y-4 p-6">
                  <div>
                    <p className="marketplace-eyebrow">Manufacturing overview</p>
                    <h2 className="marketplace-section-heading mt-2 text-2xl">About the factory</h2>
                  </div>
                  <p className="marketplace-muted whitespace-pre-wrap text-sm leading-7">
                    {profile.account.companyProfile
                      ? sentenceCase(profile.account.companyProfile)
                      : `${name} is a verified apparel manufacturing partner. Contact the factory to discuss capabilities, timelines, and sourcing requirements.`}
                  </p>
            </Card>
            </>
          )}
          addressGst={(
                <Card className="marketplace-profile-panel space-y-4 p-6">
                  <div>
                    <p className="marketplace-eyebrow">Business location</p>
                    <h2 className="marketplace-section-heading mt-2 text-2xl">Address & GST</h2>
                  </div>
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <dt className="marketplace-muted text-xs font-semibold">Public location</dt>
                      <dd className="marketplace-text mt-1 text-sm">{location || "Location not listed"}</dd>
                    </div>
                  </dl>
                  <p className="marketplace-muted text-sm">Detailed street address and tax identifiers are not displayed on public profiles.</p>
                </Card>
              )}
              products={(
                <Card className="marketplace-profile-panel space-y-4 p-6">
                  <div>
                    <p className="marketplace-eyebrow">Design & production</p>
                    <h2 className="marketplace-section-heading mt-2 text-2xl">Factory style catalog</h2>
                  </div>
                  {profile.catalog.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {profile.catalog.map((item, index) => (
                        <Link
                          key={item.id}
                          href={`/marketplace/factory/${encodeURIComponent(factorySlug)}/Products/`}
                          aria-label={`Browse ${titleCase(item.styleName)} in the factory product catalog`}
                          className="marketplace-catalog-card marketplace-catalog-product-card overflow-hidden rounded-2xl"
                        >
                          <MarketplacePublicCatalogPhoto
                            src={item.hasPhoto
                              ? `/marketplace/factory/${encodeURIComponent(factorySlug)}/Products/${encodeURIComponent(item.id)}/photo`
                              : null}
                            alt={titleCase(item.styleName)}
                            fallbackText={item.styleName.trim().slice(0, 2).toUpperCase() || "CC"}
                            loading={index === 0 ? "eager" : "lazy"}
                          />
                          <div className="space-y-2 p-4">
                            <h3 className="font-semibold">{titleCase(item.styleName)}</h3>
                            <p className="marketplace-muted text-sm">{titleCase(item.category)} · {titleCase(item.subcategory)}</p>
                            <Badge className="marketplace-badge">{titleCase(item.gender)}</Badge>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="marketplace-muted text-sm">No catalog styles are currently available for public display.</p>
                  )}
                  <Link href={`/marketplace/factory/${encodeURIComponent(factorySlug)}/Products/`} className="marketplace-link inline-flex items-center gap-2 text-sm font-semibold">
                    View all products
                  </Link>
                </Card>
              )}
              certifications={(
                <Card className="marketplace-profile-panel space-y-4 p-6">
                  <div>
                    <p className="marketplace-eyebrow">Compliance</p>
                    <h2 className="marketplace-section-heading mt-2 text-2xl">Certifications & standards</h2>
                  </div>
                  {certifications.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {certifications.map((certification) => (
                        <div key={certification} className="marketplace-certification-card flex items-center gap-3 rounded-2xl p-4">
                          <BadgeCheck className="marketplace-forest h-5 w-5 shrink-0" aria-hidden="true" />
                          <span className="font-semibold">{certification.toLocaleUpperCase()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="marketplace-muted text-sm">No certifications have been listed publicly.</p>
                  )}
                </Card>
              )}
              manpower={(
                <Card className="marketplace-profile-panel space-y-4 p-6">
                  <div>
                    <p className="marketplace-eyebrow">Workforce</p>
                    <h2 className="marketplace-section-heading mt-2 text-2xl">Manpower</h2>
                  </div>
                  <dl className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <dt className="marketplace-muted text-xs font-semibold">Total manpower</dt>
                      <dd className="marketplace-text mt-1 text-sm">{profile.account.totalManpower?.toLocaleString() ?? "Not listed"}</dd>
                    </div>
                    <div>
                      <dt className="marketplace-muted text-xs font-semibold">Skilled manpower</dt>
                      <dd className="marketplace-text mt-1 text-sm">{profile.account.skilledManpower?.toLocaleString() ?? "Not listed"}</dd>
                    </div>
                    <div>
                      <dt className="marketplace-muted text-xs font-semibold">Production lines</dt>
                      <dd className="marketplace-text mt-1 text-sm">{profile.account.productionLines ?? "Not listed"}</dd>
                    </div>
                  </dl>
                </Card>
              )}
              capacity={(
                <Card className="marketplace-profile-panel space-y-4 p-6">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="marketplace-eyebrow">Monthly availability</p>
                      <h2 className="marketplace-section-heading mt-2 text-2xl">Capacity ledger</h2>
                    </div>
                    <Badge className="marketplace-badge marketplace-badge--verified">Live availability</Badge>
                  </div>
                  <FactoryCapacityAvailability
                    capacity={profile.capacity}
                    targetId={profile.id}
                    authenticated={authenticated}
                    accounts={accounts}
                    setupHref={setupHref}
                    returnHref={`/marketplace/factory/${encodeURIComponent(createMarketplaceFactorySlug(profile.account.displayName, profile.id))}`}
                    resumeInquiry={resumeInquiry}
                    resumeCapacityMonth={resumeCapacityMonth}
                  />
                </Card>
              )}
              specializedIn={(
                <Card className="marketplace-profile-panel space-y-4 p-6">
                  <div>
                    <p className="marketplace-eyebrow">Production focus</p>
                    <h2 className="marketplace-section-heading mt-2 text-2xl">Specialized In</h2>
                  </div>
                  {specializations.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {specializations.map((specialization) => (
                        <Badge key={specialization} className="marketplace-badge">{titleCase(specialization)}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="marketplace-muted text-sm">No specializations have been listed publicly.</p>
                  )}
                </Card>
              )}
              capabilities={(
                <Card className="marketplace-profile-panel space-y-4 p-6">
                  <div>
                    <p className="marketplace-eyebrow">Published capabilities</p>
                    <h2 className="marketplace-section-heading mt-2 text-2xl">Active factory listings</h2>
                  </div>
                  <div className="space-y-3">
                    {profile.listings.map((listing) => (
                      <article key={listing.id} className="marketplace-capability-item rounded-2xl p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">{titleCase(listing.title)}</h3>
                            <p className="marketplace-muted mt-1 text-sm">{formatMarketplaceCategory(listing.category)}</p>
                          </div>
                          <Badge className="marketplace-badge marketplace-badge--verified">Published</Badge>
                        </div>
                        <p className="marketplace-muted mt-3 text-sm leading-6">{sentenceCase(listing.description)}</p>
                        {listing.specifications ? <p className="marketplace-muted mt-2 text-xs leading-5">{sentenceCase(listing.specifications)}</p> : null}
                        <dl className="marketplace-capability-metrics mt-4 grid gap-3 border-t pt-3 sm:grid-cols-3">
                          <div><dt className="marketplace-muted text-xs">Minimum order</dt><dd className="marketplace-text mt-1 text-sm font-semibold">{formatQuantity(listing.minimumOrderQuantity, listing.unit)}</dd></div>
                          <div><dt className="marketplace-muted text-xs">Listed capacity</dt><dd className="marketplace-text mt-1 text-sm font-semibold">{formatQuantity(listing.capacityQuantity, listing.unit)}</dd></div>
                          <div><dt className="marketplace-muted text-xs">Capacity month</dt><dd className="marketplace-text mt-1 text-sm font-semibold">{monthLabel(listing.capacityMonth)}</dd></div>
                        </dl>
                      </article>
                    ))}
                  </div>
                </Card>
              )}
            />
      </main>
    </div>
  );
}
