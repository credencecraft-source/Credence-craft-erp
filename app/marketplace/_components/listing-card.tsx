"use client";

import Link from "next/link";
import { ArrowUpRight, Bookmark, CheckCircle2, MapPin } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import type { PublicMarketplaceRecord } from "./marketplace-types";
import {
  createMarketplaceFactorySlug,
  formatMarketplaceCategory,
  formatMarketplaceLocation,
} from "./marketplace-types";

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
  const initials = item.account.displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const itemLocation = formatMarketplaceLocation(item.city, item.state, item.country);
  const accountName = titleCase(item.account.displayName);
  const destination = isFactory
    ? `/marketplace/factory/${encodeURIComponent(createMarketplaceFactorySlug(item.account.displayName, item.id))}`
    : `/marketplace/orders/${encodeURIComponent(item.id)}`;

  return (
    <Card className="marketplace-card marketplace-listing-card relative flex h-full flex-col gap-4 p-5">
      <Link
        href={destination}
        className="marketplace-listing-card-link absolute inset-0 z-10 rounded-2xl"
        aria-label={isFactory ? `View ${accountName} factory profile` : `View ${titleCase(item.title)} order`}
      >
        <ArrowUpRight className="marketplace-card-arrow absolute right-12 top-5 h-4 w-4" aria-hidden="true" />
      </Link>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="marketplace-medallion flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold">
            {initials || (isFactory ? "FC" : "BR")}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{accountName}</p>
            <p className="marketplace-muted mt-1 flex items-center gap-1 text-xs">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{itemLocation || "Location not listed"}</span>
            </p>
          </div>
        </div>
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
        <div className="space-y-3">
          <Badge className="marketplace-badge marketplace-badge--verified">
            <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            Verified factory
          </Badge>
          <p className="marketplace-muted line-clamp-2 text-sm leading-6">
            {item.account.specializations || item.account.companyProfile || "Apparel manufacturing"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="marketplace-badge marketplace-badge--verified">
              <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              Verified
            </Badge>
            <Badge className="marketplace-badge">{formatMarketplaceCategory(item.category)}</Badge>
          </div>
          <div>
            <h2 className="marketplace-subheading line-clamp-1">{titleCase(item.title)}</h2>
            <p className="marketplace-muted mt-1 line-clamp-2 text-sm leading-6">{sentenceCase(item.description)}</p>
          </div>
          <div className="marketplace-listing-details flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-3 text-sm">
            <span><span className="marketplace-muted">Quantity </span>{amount(item.minimumOrderQuantity, item.unit)}</span>
            <span><span className="marketplace-muted">Delivery </span>{item.targetDate ?? "To be agreed"}</span>
          </div>
        </div>
      )}
    </Card>
  );
}
