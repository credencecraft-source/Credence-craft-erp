"use client";

import { useEffect, useState } from "react";
import { Bookmark, Check, Copy } from "lucide-react";

import Button from "@/components/ui/Button";
import {
  MARKETPLACE_SHORTLIST_EVENT,
  readMarketplaceShortlist,
  writeMarketplaceShortlist,
} from "./marketplace-shortlist-storage";

export default function FactoryProfileActions({
  factoryId,
}: {
  factoryId: string;
}) {
  const [shortlisted, setShortlisted] = useState(false);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const syncShortlist = () => {
      try {
        setShortlisted(readMarketplaceShortlist().some((entry) => entry.id === factoryId));
      } catch {
        setMessage("This browser could not access the saved shortlist.");
      }
    };

    syncShortlist();
    window.addEventListener(MARKETPLACE_SHORTLIST_EVENT, syncShortlist);
    return () => window.removeEventListener(MARKETPLACE_SHORTLIST_EVENT, syncShortlist);
  }, [factoryId]);

  const toggleShortlist = () => {
    try {
      const current = readMarketplaceShortlist();
      const existing = current.some((entry) => entry.id === factoryId);
      if (existing) {
        writeMarketplaceShortlist(current.filter((entry) => entry.id !== factoryId));
        setMessage("Factory removed from your shortlist.");
        return;
      }
      if (current.length >= 4) {
        setMessage("Your shortlist is full. Remove one factory before adding another.");
        return;
      }
      if (current.some((entry) => entry.kind !== "factory")) {
        setMessage("Compare factories and orders in separate shortlists.");
        return;
      }

      writeMarketplaceShortlist([...current, { id: factoryId, kind: "factory" }]);
      setMessage("Factory added to your shortlist.");
    } catch {
      setMessage("This browser could not update the saved shortlist.");
    }
  };

  const shareProfile = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setMessage("Profile link copied.");
    } catch {
      setCopied(false);
      setMessage("Copy is unavailable in this browser. You can copy the profile URL from the address bar.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="secondary"
        className="marketplace-button marketplace-button--secondary"
        aria-pressed={shortlisted}
        onClick={toggleShortlist}
      >
        <Bookmark className={`mr-2 h-4 w-4 ${shortlisted ? "fill-current" : ""}`} aria-hidden="true" />
        {shortlisted ? "Shortlisted" : "Shortlist factory"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="marketplace-button marketplace-button--quiet"
        onClick={shareProfile}
      >
        {copied ? <Check className="mr-2 h-4 w-4" aria-hidden="true" /> : <Copy className="mr-2 h-4 w-4" aria-hidden="true" />}
        {copied ? "Link copied" : "Share profile"}
      </Button>
      {message ? <span role="status" aria-live="polite" className="marketplace-muted basis-full text-xs">{message}</span> : null}
    </div>
  );
}
