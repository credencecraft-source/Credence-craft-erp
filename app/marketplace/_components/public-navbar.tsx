"use client";

import Link from "next/link";
import { useState } from "react";
import { Bookmark, Building2, ClipboardList, Search, X } from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { MarketplaceMode } from "./marketplace-types";

const modes: Array<{
  value: MarketplaceMode;
  label: string;
  icon: typeof Building2;
}> = [
  { value: "factory", label: "Factories", icon: Building2 },
  { value: "order", label: "Orders", icon: ClipboardList },
];

export default function PublicNavbar({
  mode,
  counts,
  shortlistCount,
  authenticated,
  workspaceId,
  search,
  onSearchChange,
  onModeChange,
  onOpenShortlist,
}: {
  mode: MarketplaceMode;
  counts: Record<MarketplaceMode, number>;
  shortlistCount: number;
  authenticated: boolean;
  workspaceId?: string;
  search: string;
  onSearchChange: (value: string) => void;
  onModeChange: (mode: MarketplaceMode) => void;
  onOpenShortlist: () => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);

  const closeSearch = () => {
    onSearchChange("");
    setSearchOpen(false);
  };

  return (
    <header className="marketplace-header sticky top-0 z-30 backdrop-blur">
      <div className="marketplace-navbar-inner mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/marketplace" className="marketplace-brand flex items-center gap-3 rounded-lg">
          <span className="marketplace-brand-mark flex h-10 w-10 items-center justify-center rounded-2xl">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="marketplace-brand-name block text-sm font-bold">Credence Craft</span>
            <span className="marketplace-muted block text-xs">Apparel Marketplace</span>
          </span>
        </Link>

        <div className="marketplace-mode-search-group order-3 flex w-full items-center justify-center gap-2 sm:order-none sm:w-auto">
          <nav aria-label="Marketplace categories" className="marketplace-mode-switcher flex min-w-0 gap-1 overflow-x-auto rounded-2xl p-1">
            {modes.map(({ value, label, icon: Icon }) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant="ghost"
                aria-pressed={mode === value}
                onClick={() => onModeChange(value)}
                className={`marketplace-button marketplace-button--mode shrink-0 ${mode === value ? "marketplace-button--active" : ""}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
                <span className="marketplace-count rounded-full px-1.5 py-0.5 text-[0.65rem]">{counts[value]}</span>
              </Button>
            ))}
          </nav>
          <div className={`marketplace-header-search ${searchOpen ? "marketplace-header-search--open" : ""}`} role="search">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={`marketplace-button marketplace-button--mode marketplace-header-search-trigger ${searchOpen ? "marketplace-button--active" : ""}`}
              aria-label={searchOpen ? "Clear and close search" : "Open marketplace search"}
              aria-expanded={searchOpen}
              aria-controls="marketplace-header-search-input"
              onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
            >
              {searchOpen
                ? <X className="h-4 w-4" aria-hidden="true" />
                : <Search className="h-4 w-4" aria-hidden="true" />}
              <span className="sr-only">{searchOpen ? "Close search" : "Search"}</span>
            </Button>
            {searchOpen ? (
              <div className="marketplace-header-search-input-wrap">
                <Input
                  id="marketplace-header-search-input"
                  aria-label="Search marketplace"
                  type="search"
                  autoFocus
                  value={search}
                  onChange={(event) => onSearchChange(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") closeSearch();
                  }}
                  placeholder="Search factories and brands..."
                  className="marketplace-input marketplace-header-search-input"
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" size="sm" className="marketplace-button marketplace-button--secondary" onClick={onOpenShortlist} aria-label={`Open shortlist, ${shortlistCount} items`}>
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Shortlist</span>
            <span>{shortlistCount}</span>
          </Button>
          <Link href={authenticated && workspaceId
            ? `/workspace/${encodeURIComponent(workspaceId)}/marketplace/listings/create?mode=factory`
            : "/login?redirect=%2Fmarketplace"}>
            <Button type="button" size="sm" className="marketplace-button marketplace-button--primary">{authenticated ? "Post requirement" : "Sign in / Post requirement"}</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
