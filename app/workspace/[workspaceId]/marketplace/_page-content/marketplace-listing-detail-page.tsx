import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Page from "@/components/ui/Page";
import Section from "@/components/ui/Section";
import { requireSessionUser } from "@/lib/auth/session-manager";
import { MARKETPLACE_CATEGORY_OPTIONS, MARKETPLACE_PROVIDER_OPTIONS } from "@/lib/marketplace/marketplace-options";
import {
  getMarketplaceListing,
  listPublicMarketplaceFactoryCapacityEntries,
} from "@/lib/services/marketplace/marketplace-service";
import MarketplaceListingProfileView from "../_components/marketplace-listing-profile-view";

type SearchParams = {
  marketplaceAccountId?: string | string[];
  mode?: string | string[];
  tab?: string | string[];
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function locationText(record: {
  location_city: string | null;
  location_state: string | null;
  location_country: string | null;
}) {
  return [record.location_city, record.location_state, record.location_country].filter(Boolean).join(", ");
}

export default async function MarketplaceListingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string; listingId: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const { workspaceId, listingId } = await params;
  const query = (await searchParams) ?? {};
  const marketplaceAccountId = firstValue(query.marketplaceAccountId);
  const modeValue = firstValue(query.mode);
  const mode = modeValue === "order" ? "order" : "factory";
  const requestedTab = firstValue(query.tab);
  const tab = requestedTab === "my-listings" || requestedTab === "acceptances" || requestedTab === "purchase-orders"
    ? requestedTab
    : "discover";
  const user = await requireSessionUser();
  if (!user.workspace_id) redirect("/");
  if (user.workspace_id !== workspaceId) notFound();

  const listing = await getMarketplaceListing(user.id, listingId, marketplaceAccountId);
  if (!listing) notFound();
  const capacityEntries = listing.provider_type === "FACTORY"
    ? await listPublicMarketplaceFactoryCapacityEntries(user.id, listing.marketplace_account_id)
    : [];

  const categoryLabel = MARKETPLACE_CATEGORY_OPTIONS.find((option) => option.value === listing.category)?.label
    ?? listing.category;
  const providerLabel = MARKETPLACE_PROVIDER_OPTIONS.find((option) => option.value === listing.provider_type)?.label
    ?? listing.provider_type;
  const location = locationText(listing);
  const marketplacePath = `/workspace/${encodeURIComponent(workspaceId)}/marketplace?tab=${tab}&mode=${mode}${marketplaceAccountId ? `&marketplaceAccountId=${encodeURIComponent(marketplaceAccountId)}` : ""}`;
  return (
    <Page className="max-w-5xl">
      <Section className="space-y-6">
        <header className="erp-page-header">
          <div className="space-y-2">
            <p className="erp-eyebrow">Marketplace / Listing</p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{categoryLabel}</Badge>
              <Badge>{providerLabel}</Badge>
              {listing.status !== "PUBLISHED" ? <Badge>{listing.status}</Badge> : null}
            </div>
            <h1 className="erp-page-heading">
              {listing.provider_type === "FACTORY" ? listing.account.display_name : listing.title}
            </h1>
            {listing.provider_type === "FACTORY" ? (
              <p className="text-sm text-[var(--erp-muted)]">{listing.title}</p>
            ) : null}
          </div>
          <Link href={marketplacePath}>
            <Button variant="secondary">Back to Marketplace</Button>
          </Link>
        </header>

        {listing.provider_type === "FACTORY" ? (
          <MarketplaceListingProfileView
            profile={{
              displayName: listing.account.display_name,
              email: listing.account.email,
              mobileNumber: listing.account.mobile_number,
              gstNumber: listing.account.gst_number,
              addressLine1: listing.account.address_line_1,
              addressLine2: listing.account.address_line_2,
              city: listing.account.city,
              state: listing.account.state,
              country: listing.account.country,
              postalCode: listing.account.postal_code,
              companyProfile: listing.account.company_profile,
              certificationsText: listing.account.certifications_text,
              specializedInText: listing.account.specialized_in_text,
              totalManpower: listing.account.total_manpower,
              skilledManpower: listing.account.skilled_manpower,
              productionLines: listing.account.production_lines,
            }}
            catalogItems={listing.account.factoryCatalogItems.map((item) => ({
              id: item.id,
              category: item.category,
              subcategory: item.subcategory,
              gender: item.gender,
              styleName: item.style_name,
            }))}
            capacityEntries={capacityEntries.map((entry) => ({
              id: entry.id,
              month: entry.capacity_month.toISOString().slice(0, 7),
              totalCapacity: entry.total_capacity.toString(),
              bookedCapacity: entry.booked_capacity.toString(),
              quantity: entry.capacity_quantity.toString(),
              unit: entry.unit,
              notes: entry.notes,
            }))}
          />
        ) : null}

        <Card className="space-y-6">
          <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--erp-text)]">{listing.description}</p>
          {listing.specifications ? (
            <div className="border-t border-[var(--erp-border)] pt-5">
              <h2 className="text-sm font-semibold text-[var(--erp-text)]">Specifications</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--erp-muted)]">{listing.specifications}</p>
            </div>
          ) : null}
          <dl className="grid gap-5 border-t border-[var(--erp-border)] pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Provider</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--erp-text)]">{providerLabel}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Brand or product line</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--erp-text)]">{listing.brand_name ?? "Not specified"}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Price</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--erp-text)]">
                {listing.price ? `${listing.price.toFixed(2)} ${listing.currency}` : "Price on request"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Minimum order</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--erp-text)]">
                {listing.minimum_order_quantity && listing.unit
                  ? `${listing.minimum_order_quantity.toString()} ${listing.unit}`
                  : "Discuss with provider"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Location</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--erp-text)]">{location || "Not specified"}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--erp-muted)]">Published</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--erp-text)]">{listing.created_at.toLocaleDateString()}</dd>
            </div>
          </dl>
        </Card>
      </Section>
    </Page>
  );
}
