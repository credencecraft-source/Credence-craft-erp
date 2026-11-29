"use client";

import Link from "next/link";
import { Bookmark, CalendarDays, CheckCircle2, MapPin, PackageCheck } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import type { PublicMarketplaceRecord } from "./marketplace-types";
import { formatMarketplaceCategory, formatMarketplaceLocation } from "./marketplace-types";

function amount(value: string | null, unit: string | null) {
  if (!value) return "Discuss with provider";
  return `${Number(value).toLocaleString()}${unit ? ` ${unit}` : ""}`;
}

function titleCase(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase());
}

function sentenceCase(value: string) {
  const text = value.trim().toLocaleLowerCase();
  return text ? text[0].toLocaleUpperCase() + text.slice(1) : "";
}

export default function ListingCard({
  item,
  shortlisted,
  onToggleShortlist,
}: {
  item: PublicMarketplaceRecord;
  shortlisted: boolean;
  onToggleShortlist: () => void;
}) {
  const isFactory = item.providerType === "FACTORY";
  const certifications = item.account.certifications
    ?.split(/[,;\n]/)
    .map((value) => value.trim())
    .filter(Boolean)
    .slice(0, 3) ?? [];
  const initials = item.account.displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const profileListingCount = item.factoryListings?.length ?? 0;
  const itemLocation = formatMarketplaceLocation(item.city, item.state, item.country);
  const accountName = titleCase(item.account.displayName);

  return (
    <Card className={`marketplace-card relative flex h-full flex-col gap-5 ${isFactory ? "marketplace-factory-card" : ""}`}>
      {isFactory ? (
        <Link
          href={`/marketplace/factories/${encodeURIComponent(item.id)}`}
          className="marketplace-factory-card-link absolute inset-0 z-10 rounded-2xl"
          aria-label={`View ${item.account.displayName} factory profile`}
        >
          <span className="sr-only">View factory profile</span>
        </Link>
      ) : null}
      <div className="flex items-start justify-between gap-3">
        {isFactory ? (
          <div className="marketplace-factory-identity flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="marketplace-medallion flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-sm font-bold">
              {initials || "FC"}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">{accountName}</span>
              <span className="marketplace-muted mt-1 flex items-center gap-1 text-xs">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{itemLocation || "Location not listed"}</span>
              </span>
            </span>
          </div>
        ) : (
          <div className="flex min-w-0 items-center gap-3">
            <div aria-hidden="true" className="marketplace-medallion flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-sm font-bold">
              {initials || "BR"}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{accountName}</p>
              <p className="marketplace-muted mt-1 flex items-center gap-1 text-xs">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{itemLocation || "Location not listed"}</span>
              </p>
            </div>
          </div>
        )}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-label={shortlisted ? "Remove from shortlist" : "Add to shortlist"}
          aria-pressed={shortlisted}
          onClick={onToggleShortlist}
          className="marketplace-button marketplace-button--icon relative z-20"
        >
          <Bookmark className={`h-4 w-4 ${shortlisted ? "fill-current text-[var(--marketplace-gold)]" : ""}`} aria-hidden="true" />
        </Button>
      </div>

      {isFactory ? (
        <div className="marketplace-factory-profile-button flex flex-1 flex-col items-start gap-4 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="marketplace-badge marketplace-badge--verified"><CheckCircle2 className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />Verified</Badge>
            <Badge className="marketplace-badge">Factory profile</Badge>
          </div>
          <p className="marketplace-muted line-clamp-3 text-sm leading-6">
            {item.account.specializations || item.account.companyProfile || "Verified apparel manufacturing partner."}
          </p>
          <div className="marketplace-factory-metrics grid w-full grid-cols-3 gap-3 border-y py-4">
            <div className="min-w-0">
              <span className="marketplace-muted block text-xs">Production lines</span>
              <span className="mt-1 block truncate text-sm font-semibold">{item.account.productionLines ?? "Not listed"}</span>
            </div>
            <div className="min-w-0">
              <span className="marketplace-muted block text-xs">Team</span>
              <span className="mt-1 block truncate text-sm font-semibold">{item.account.totalManpower ?? "Not listed"}</span>
            </div>
            <div className="min-w-0">
              <span className="marketplace-muted block text-xs">Capacity listings</span>
              <span className="mt-1 block truncate text-sm font-semibold">{profileListingCount || 1}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {certifications.map((cert) => <Badge key={cert} className="marketplace-badge">{cert}</Badge>)}
            {item.account.specializations && item.account.specializations !== item.specifications
              ? <Badge className="marketplace-badge">{item.account.specializations}</Badge>
              : null}
          </div>
          <span className="marketplace-profile-link mt-auto font-semibold">View factory profile</span>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="marketplace-badge marketplace-badge--verified"><CheckCircle2 className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />Verified</Badge>
              <Badge className="marketplace-badge">{formatMarketplaceCategory(item.category)}</Badge>
            </div>
            <h2 className="text-lg font-semibold">{titleCase(item.title)}</h2>
            <p className="marketplace-muted line-clamp-3 text-sm leading-6">{sentenceCase(item.description)}</p>
          </div>

          <dl className="marketplace-factory-metrics grid grid-cols-3 gap-3 border-y py-4">
            <div className="min-w-0">
              <dt className="marketplace-muted text-xs">Order qty</dt>
              <dd className="mt-1 truncate text-sm font-semibold">{amount(item.minimumOrderQuantity, item.unit)}</dd>
            </div>
            <div className="min-w-0">
              <dt className="marketplace-muted text-xs">Target price</dt>
              <dd className="mt-1 truncate text-sm font-semibold">
                {item.price ? `${Number(item.price).toLocaleString()} ${item.currency}` : "On request"}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="marketplace-muted text-xs">Target date</dt>
              <dd className="mt-1 truncate text-sm font-semibold">{item.targetDate ?? "To be agreed"}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-2">
            {item.brandName ? <Badge className="marketplace-badge">{titleCase(item.brandName)}</Badge> : null}
            {item.targetDate ? <Badge className="marketplace-badge"><CalendarDays className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />Due {item.targetDate}</Badge> : null}
          </div>
          {item.specifications ? (
            <p className="marketplace-muted line-clamp-2 text-xs leading-5">
              <PackageCheck className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />{sentenceCase(item.specifications)}
            </p>
          ) : null}
          <Link
            href={`/marketplace/orders/${encodeURIComponent(item.id)}`}
            className="marketplace-button marketplace-button--outline marketplace-card-link mt-auto w-full"
          >
            View specs & submit proposal
          </Link>
        </>
      )}
    </Card>
  );
}
