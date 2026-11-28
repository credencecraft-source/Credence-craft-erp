import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, CalendarDays, MapPin, PackageCheck } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import MarketplaceInquiryForm from "./marketplace-inquiry-form";
import styles from "./marketplace-public-theme.module.css";
import type { PublicMarketplaceAccountOption } from "./marketplace-types";
import type { getPublicMarketplaceOrder } from "@/lib/services/marketplace/marketplace-service";
import { formatMarketplaceCategory, formatMarketplaceLocation } from "./marketplace-types";

type MarketplaceOrder = NonNullable<Awaited<ReturnType<typeof getPublicMarketplaceOrder>>>;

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

export default function MarketplaceOrderDetailPage({
  item,
  authenticated,
  accounts,
  setupHref,
  resumeInquiry,
}: {
  item: MarketplaceOrder;
  authenticated: boolean;
  accounts: PublicMarketplaceAccountOption[];
  setupHref: string;
  resumeInquiry: boolean;
}) {
  const brandName = titleCase(item.account.displayName);
  const category = formatMarketplaceCategory(item.category);
  const location = formatMarketplaceLocation(item.city, item.state, item.country);
  const inquiryReturnHref = `/marketplace/orders/${encodeURIComponent(item.id)}`;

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
          <Link href="/login?redirect=%2Fmarketplace" className="marketplace-profile-signin rounded-xl px-4 py-2 text-sm font-semibold">Sign in</Link>
        </div>
      </header>

      <main className="marketplace-profile-main mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="marketplace-profile-breadcrumb">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link href="/marketplace?mode=order" className="marketplace-back-link inline-flex items-center gap-2 rounded-xl px-3 py-2 font-semibold">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Marketplace
            </Link>
            <span aria-hidden="true" className="marketplace-muted">/</span>
            <Link href="/marketplace?mode=order" className="marketplace-link font-medium">Orders</Link>
            <span aria-hidden="true" className="marketplace-muted">/</span>
            <span aria-current="page" className="marketplace-muted">{titleCase(item.title)}</span>
          </div>
        </nav>

        <section className="marketplace-factory-hero marketplace-order-hero rounded-[1.75rem] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div aria-hidden="true" className="marketplace-medallion marketplace-factory-monogram flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl text-2xl font-bold">
              {brandName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "BR"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="marketplace-badge marketplace-badge--verified"><BadgeCheck className="mr-1 h-4 w-4" aria-hidden="true" />Verified brand</Badge>
                <Badge className="marketplace-badge">{item.targetType === "REQUIREMENT" ? "Open requirement" : "Published order"}</Badge>
                <Badge className="marketplace-badge">{category}</Badge>
              </div>
              <h1 className="marketplace-display-heading mt-4">{titleCase(item.title)}</h1>
              <p className="marketplace-muted mt-3 text-sm">Posted by {brandName}</p>
              {location ? <p className="marketplace-muted mt-2 flex items-center gap-2 text-sm"><MapPin className="h-4 w-4" aria-hidden="true" />{location}</p> : null}
            </div>
          </div>
          <dl className="marketplace-profile-metrics mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="marketplace-profile-metric rounded-2xl p-4">
              <dt className="marketplace-muted flex items-center gap-2 text-xs"><PackageCheck className="h-4 w-4" aria-hidden="true" />Required quantity</dt>
              <dd className="marketplace-text mt-2 text-xl font-semibold">{quantity(item.minimumOrderQuantity, item.unit)}</dd>
            </div>
            <div className="marketplace-profile-metric rounded-2xl p-4">
              <dt className="marketplace-muted text-xs">Target price</dt>
              <dd className="marketplace-text mt-2 text-xl font-semibold">{item.price ? `${quantity(item.price, item.currency)}` : "On request"}</dd>
            </div>
            <div className="marketplace-profile-metric rounded-2xl p-4">
              <dt className="marketplace-muted flex items-center gap-2 text-xs"><CalendarDays className="h-4 w-4" aria-hidden="true" />Target delivery</dt>
              <dd className="marketplace-text mt-2 text-xl font-semibold">{item.targetDate ?? "To be agreed"}</dd>
            </div>
          </dl>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Card className="marketplace-profile-panel space-y-4 p-6">
              <div>
                <p className="marketplace-eyebrow">Sourcing brief</p>
                <h2 className="marketplace-section-heading mt-2 text-2xl">Order overview</h2>
              </div>
              <p className="marketplace-muted whitespace-pre-wrap text-sm leading-7">{sentenceCase(item.description)}</p>
              {item.specifications ? (
                <div className="marketplace-order-specifications rounded-2xl p-5">
                  <h3 className="marketplace-subheading">Technical specifications</h3>
                  <p className="marketplace-muted mt-2 whitespace-pre-wrap text-sm leading-6">{sentenceCase(item.specifications)}</p>
                </div>
              ) : null}
            </Card>
            <Card className="marketplace-profile-panel space-y-4 p-6">
              <div>
                <p className="marketplace-eyebrow">Buyer profile</p>
                <h2 className="marketplace-section-heading mt-2 text-2xl">{brandName}</h2>
              </div>
              <p className="marketplace-muted text-sm leading-7">
                {item.account.companyProfile
                  ? sentenceCase(item.account.companyProfile)
                  : "This verified brand is inviting apparel sourcing proposals through Credence Craft Marketplace."}
              </p>
              {item.account.specializations ? (
                <div className="flex flex-wrap gap-2">
                  {item.account.specializations.split(/[,;\n]/).map((tag) => tag.trim()).filter(Boolean).map((tag) => (
                    <Badge key={tag} className="marketplace-badge">{titleCase(tag)}</Badge>
                  ))}
                </div>
              ) : null}
            </Card>
          </div>

          <aside className="lg:col-span-4">
            <Card className="marketplace-inquiry-card space-y-5 p-6 lg:sticky lg:top-8">
              <div>
                <p className="marketplace-eyebrow">Respond to the buyer</p>
                <h2 className="marketplace-section-heading mt-2 text-2xl">Submit a proposal</h2>
                <p className="marketplace-muted mt-2 text-sm leading-6">Share your offer and production timeline with {brandName}.</p>
              </div>
              <MarketplaceInquiryForm
                targetId={item.id}
                targetType={item.targetType}
                authenticated={authenticated}
                accounts={accounts}
                setupHref={setupHref}
                returnHref={inquiryReturnHref}
                dateMode="date"
                productCategory={category}
                resumeDraft={resumeInquiry}
                submitLabel="Submit proposal"
                signInLabel="Sign in to submit a proposal"
              />
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
