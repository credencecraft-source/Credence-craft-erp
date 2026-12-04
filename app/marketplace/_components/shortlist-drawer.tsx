"use client";

import Link from "next/link";
import { Bookmark, X } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import styles from "./marketplace-public-theme.module.css";
import type { PublicMarketplaceRecord } from "./marketplace-types";
import {
  createMarketplaceFactorySlug,
  formatMarketplaceCategory,
  formatMarketplaceLocation,
} from "./marketplace-types";

function titleCase(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase());
}

export default function ShortlistDrawer({
  open,
  items,
  onClose,
  onRemove,
}: {
  open: boolean;
  items: PublicMarketplaceRecord[];
  onClose: () => void;
  onRemove: (id: string) => void;
}) {
  const isFactoryShortlist = items[0]?.providerType === "FACTORY";

  return (
    <Modal open={open} onClose={onClose} ariaLabelledBy="public-shortlist-title" size="rectangle" className={styles.modalShell}>
      <div data-marketplace-theme="atelier-gold" className={`${styles.themeScope} marketplace-modal-content space-y-6 p-6`}>
        <header className="marketplace-modal-header flex items-start justify-between gap-4 pb-4">
          <div>
            <p className="marketplace-eyebrow">Compare options</p>
            <h2 id="public-shortlist-title" className="marketplace-section-heading text-xl">Your shortlist <span className="marketplace-muted">({items.length}/4)</span></h2>
          </div>
          <Button type="button" variant="ghost" className="marketplace-button marketplace-button--icon" aria-label="Close shortlist" onClick={onClose}><X className="h-5 w-5" aria-hidden="true" /></Button>
        </header>

        {items.length === 0 ? (
          <div className="marketplace-empty-state rounded-2xl p-8 text-center">
            <Bookmark className="marketplace-gold mx-auto h-8 w-8" aria-hidden="true" />
            <p className="mt-3 font-semibold">Your shortlist is empty</p>
            <p className="marketplace-muted mt-1 text-sm">Bookmark factories or orders to compare them here.</p>
          </div>
        ) : (
          <>
            <p className="marketplace-muted text-sm">Compare up to four {isFactoryShortlist ? "factories" : "orders"} side by side.</p>
            <div className="overflow-x-auto">
              <table className="marketplace-comparison-table w-full min-w-[42rem] border-collapse text-left text-sm">
                <thead><tr><th className="p-3 text-xs font-semibold uppercase">Measure</th>{items.map((item) => <th key={item.id} className="min-w-40 p-3 font-semibold">{titleCase(item.account.displayName)}</th>)}</tr></thead>
                <tbody>
                  <tr><th className="p-3 font-medium">Factory / order</th>{items.map((item) => <td key={item.id} className="p-3">{isFactoryShortlist ? "Factory profile" : item.title}</td>)}</tr>
                  <tr><th className="p-3 font-medium">{isFactoryShortlist ? "MOQ by capability" : "Required quantity"}</th>{items.map((item) => <td key={item.id} className="p-3">{isFactoryShortlist ? (item.factoryListings?.map((listing) => `${listing.title}: ${listing.minimumOrderQuantity ? `${Number(listing.minimumOrderQuantity).toLocaleString()} ${listing.unit ?? ""}` : "Not listed"}`).join(" · ") || "Not listed") : (item.minimumOrderQuantity ? `${item.minimumOrderQuantity} ${item.unit ?? ""}` : "Not listed")}</td>)}</tr>
                  <tr><th className="p-3 font-medium">{isFactoryShortlist ? "Listed capacity" : "Indicative price"}</th>{items.map((item) => <td key={item.id} className="p-3">{isFactoryShortlist ? (item.factoryListings?.map((listing) => listing.capacityQuantity ? `${listing.title}: ${Number(listing.capacityQuantity).toLocaleString()} ${listing.unit ?? ""}` : null).filter(Boolean).join(" · ") || "Not listed") : (item.price ? `${item.price} ${item.currency}` : "On request")}</td>)}</tr>
                  <tr><th className="p-3 font-medium">{isFactoryShortlist ? "Certifications" : "Target date"}</th>{items.map((item) => <td key={item.id} className="p-3">{isFactoryShortlist ? (item.account.certifications || "Not listed") : (item.targetDate || "To be agreed")}</td>)}</tr>
                  <tr><th className="p-3 font-medium">Location</th>{items.map((item) => <td key={item.id} className="p-3">{formatMarketplaceLocation(item.city, item.state, item.country) || "Not listed"}</td>)}</tr>
                </tbody>
              </table>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {items.map((item) => (
                <article key={item.id} className="marketplace-shortlist-item min-w-0 rounded-xl p-4">
                  <p className="line-clamp-2 font-semibold">{isFactoryShortlist ? titleCase(item.account.displayName) : titleCase(item.title)}</p>
                  <Badge className="marketplace-badge">{formatMarketplaceCategory(item.category)}</Badge>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={isFactoryShortlist
                        ? `/marketplace/factory/${encodeURIComponent(createMarketplaceFactorySlug(item.account.displayName, item.id))}`
                        : `/marketplace/orders/${encodeURIComponent(item.id)}`}
                      className="marketplace-button marketplace-button--secondary marketplace-shortlist-link"
                    >
                      {isFactoryShortlist ? "View profile" : "View order"}
                    </Link>
                    <Button type="button" size="sm" variant="ghost" className="marketplace-button marketplace-button--quiet" onClick={() => onRemove(item.id)}>Remove</Button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
