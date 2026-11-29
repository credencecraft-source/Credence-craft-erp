import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, MapPin, PackageCheck, Scissors, Users } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import MarketplaceInquiryForm from "./marketplace-inquiry-form";
import FactoryProfileActions from "./factory-profile-actions";
import styles from "./marketplace-public-theme.module.css";
import type { PublicMarketplaceAccountOption } from "./marketplace-types";
import { formatMarketplaceCategory, formatMarketplaceLocation } from "./marketplace-types";
import type { getPublicMarketplaceFactoryProfile } from "@/lib/services/marketplace/marketplace-service";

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
  authenticated,
  accounts,
  setupHref,
  resumeInquiry,
}: {
  profile: FactoryProfile;
  authenticated: boolean;
  accounts: PublicMarketplaceAccountOption[];
  setupHref: string;
  resumeInquiry: boolean;
}) {
  const name = titleCase(profile.account.displayName);
  const location = formatMarketplaceLocation(profile.city, profile.state, profile.country);
  const certifications = tags(profile.account.certifications);
  const specializations = tags(profile.account.specializations);
  const minimumOrder = profile.listings
    .map((listing) => ({ listing, value: Number(listing.minimumOrderQuantity ?? Number.MAX_SAFE_INTEGER) }))
    .sort((left, right) => left.value - right.value)[0];
  const nextCapacity = profile.capacity[0];
  const capabilityOptions = profile.listings.map((listing) => ({
    listingId: listing.id,
    category: formatMarketplaceCategory(listing.category),
    label: `${formatMarketplaceCategory(listing.category)} — ${titleCase(listing.title)}`,
  }));
  const inquiryReturnHref = `/marketplace/factories/${encodeURIComponent(profile.id)}`;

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
          <Link href="/login?redirect=%2Fmarketplace" className="marketplace-profile-signin rounded-xl px-4 py-2 text-sm font-semibold">
            Sign in
          </Link>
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
                {specializations.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {specializations.map((specialization) => (
                      <Badge key={specialization} className="marketplace-badge">{titleCase(specialization)}</Badge>
                    ))}
                  </div>
                ) : null}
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

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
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
              {profile.account.skilledManpower !== null && profile.account.skilledManpower !== undefined ? (
                <p className="marketplace-muted text-sm">Skilled workforce: <strong className="marketplace-text">{profile.account.skilledManpower.toLocaleString()}</strong></p>
              ) : null}
            </Card>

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

            <Card className="marketplace-profile-panel space-y-4 p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="marketplace-eyebrow">Monthly availability</p>
                  <h2 className="marketplace-section-heading mt-2 text-2xl">Capacity ledger</h2>
                </div>
                <Badge className="marketplace-badge marketplace-badge--verified">Live availability</Badge>
              </div>
              {profile.capacity.length > 0 ? (
                <div className="space-y-4">
                  {profile.capacity.map((entry, index) => {
                    const total = Number(entry.totalCapacity);
                    const booked = Number(entry.bookedCapacity);
                    const available = Number(entry.availableCapacity);
                    const totalWidth = total > 0 ? Math.min(100, (available / total) * 100) : 0;
                    const bookedWidth = total > 0 ? Math.min(100 - totalWidth, (booked / total) * 100) : 0;

                    return (
                      <div key={`${entry.month ?? "listing"}-${entry.unit}-${index}`} className="marketplace-capacity-row rounded-2xl p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h3 className="font-semibold">{monthLabel(entry.month)}</h3>
                          {entry.source === "PUBLISHED_LISTING" ? (
                            <span className="marketplace-muted text-xs">Listing-level capacity</span>
                          ) : (
                            <span className="marketplace-forest text-xs font-semibold">Ledger updated</span>
                          )}
                        </div>
                        <div className="marketplace-capacity-track mt-4 flex h-3 overflow-hidden rounded-full" aria-label={`${formatQuantity(entry.availableCapacity, entry.unit)} available`}>
                          <span className="marketplace-capacity-segment marketplace-capacity-segment--available" style={{ width: `${totalWidth}%` }} />
                          <span className="marketplace-capacity-segment marketplace-capacity-segment--booked" style={{ width: `${bookedWidth}%` }} />
                        </div>
                        <dl className="mt-4 grid grid-cols-3 gap-3 text-xs">
                          <div><dt className="marketplace-muted">Total</dt><dd className="marketplace-text mt-1 font-semibold">{formatQuantity(entry.totalCapacity, entry.unit)}</dd></div>
                          <div><dt className="marketplace-muted">Booked</dt><dd className="marketplace-text mt-1 font-semibold">{formatQuantity(entry.bookedCapacity, entry.unit)}</dd></div>
                          <div><dt className="marketplace-forest font-semibold">Available</dt><dd className="marketplace-forest mt-1 font-semibold">{formatQuantity(entry.availableCapacity, entry.unit)}</dd></div>
                        </dl>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="marketplace-muted text-sm">No monthly capacity has been published. Contact the factory for current availability.</p>
              )}
              {profile.capacity.some((entry) => entry.source === "PUBLISHED_LISTING") ? (
                <p className="marketplace-muted text-xs leading-5">Capacity is shown from published listing figures because public monthly ledger entries are not available.</p>
              ) : null}
            </Card>

            <Card className="marketplace-profile-panel space-y-4 p-6">
              <div>
                <p className="marketplace-eyebrow">Design & production</p>
                <h2 className="marketplace-section-heading mt-2 text-2xl">Factory style catalog</h2>
              </div>
              {profile.catalog.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {profile.catalog.map((item, index) => (
                    <article key={`${item.styleName}-${item.subcategory}-${index}`} className="marketplace-catalog-card overflow-hidden rounded-2xl">
                      <div aria-hidden="true" className="marketplace-catalog-art flex h-36 items-center justify-center">
                        <span className="marketplace-medallion flex h-16 w-16 items-center justify-center rounded-2xl text-lg font-bold">
                          {item.styleName.trim().slice(0, 2).toUpperCase() || "CC"}
                        </span>
                      </div>
                      <div className="space-y-2 p-4">
                        <h3 className="font-semibold">{titleCase(item.styleName)}</h3>
                        <p className="marketplace-muted text-sm">{titleCase(item.category)} · {titleCase(item.subcategory)}</p>
                        <Badge className="marketplace-badge">{titleCase(item.gender)}</Badge>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="marketplace-muted text-sm">No catalog styles are currently available for public display.</p>
              )}
            </Card>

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
          </div>

          <aside className="lg:col-span-4">
            <Card className="marketplace-inquiry-card space-y-5 p-6 lg:sticky lg:top-8">
              <div>
                <p className="marketplace-eyebrow">Start a conversation</p>
                <h2 className="marketplace-section-heading mt-2 text-2xl">Request a factory quote</h2>
                <p className="marketplace-muted mt-2 text-sm leading-6">Share your requirements directly with this verified manufacturer.</p>
              </div>
              <MarketplaceInquiryForm
                targetId={profile.id}
                targetType="LISTING"
                authenticated={authenticated}
                accounts={accounts}
                setupHref={setupHref}
                returnHref={inquiryReturnHref}
                dateMode="month"
                productCategory={capabilityOptions[0]?.category ?? "Apparel manufacturing"}
                capabilities={capabilityOptions}
                resumeDraft={resumeInquiry}
                submitLabel="Request factory quote"
                signInLabel="Sign in to request a quote"
              />
              <p className="marketplace-muted text-xs leading-5">Your contact details are shared only after you sign in and submit this inquiry.</p>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
