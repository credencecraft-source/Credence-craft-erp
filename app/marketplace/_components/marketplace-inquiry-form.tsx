"use client";

import { useActionState, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import {
  submitPublicMarketplaceInquiryAction,
  type PublicInquiryActionState,
} from "../_actions/public-marketplace-actions";
import MarketplaceDropdown from "./marketplace-dropdown";
import type { PublicMarketplaceAccountOption } from "./marketplace-types";

const INQUIRY_DRAFT_KEY = "cc.marketplace.inquiry-draft.v1";

export type MarketplaceInquiryDraft = {
  targetId: string;
  targetType: "LISTING" | "REQUIREMENT";
  quantity: string;
  targetDate: string;
  productCategory: string;
  notes: string;
};

type CapabilityOption = {
  listingId: string;
  category: string;
  label: string;
};

function isMarketplaceInquiryDraft(value: unknown): value is MarketplaceInquiryDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as Record<string, unknown>;
  return typeof draft.targetId === "string"
    && (draft.targetType === "LISTING" || draft.targetType === "REQUIREMENT")
    && typeof draft.quantity === "string"
    && typeof draft.targetDate === "string"
    && typeof draft.productCategory === "string"
    && typeof draft.notes === "string";
}

export default function MarketplaceInquiryForm({
  targetId,
  targetType,
  authenticated,
  accounts,
  setupHref,
  returnHref,
  dateMode,
  productCategory,
  initialTargetDate = "",
  accountLoadStatus = "ready",
  accountLoadError = "",
  onRetryAccounts,
  capabilities = [],
  resumeDraft = false,
  submitLabel = "Send sourcing inquiry",
  signInLabel = "Sign in to send an inquiry",
}: {
  targetId: string;
  targetType: "LISTING" | "REQUIREMENT";
  authenticated: boolean;
  accounts: PublicMarketplaceAccountOption[];
  setupHref: string;
  returnHref: string;
  dateMode: "month" | "date";
  productCategory: string;
  initialTargetDate?: string;
  accountLoadStatus?: "idle" | "loading" | "ready" | "error";
  accountLoadError?: string;
  onRetryAccounts?: () => void;
  capabilities?: CapabilityOption[];
  resumeDraft?: boolean;
  submitLabel?: string;
  signInLabel?: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<PublicInquiryActionState, FormData>(
    submitPublicMarketplaceInquiryAction,
    {},
  );
  const [selectedAccountId, setSelectedAccountId] = useState(accounts[0]?.marketplaceAccountId ?? "");
  const [selectedCapabilityId, setSelectedCapabilityId] = useState(capabilities[0]?.listingId ?? targetId);
  const [quantity, setQuantity] = useState("");
  const [targetDate, setTargetDate] = useState(initialTargetDate);
  const [notes, setNotes] = useState("");
  const [draftError, setDraftError] = useState("");

  const accountOptions = accounts;
  const effectiveAccountId = selectedAccountId || accountOptions[0]?.marketplaceAccountId || "";
  const selectedCapability = capabilities.find((option) => option.listingId === selectedCapabilityId);
  const inquiryTargetId = selectedCapability?.listingId ?? targetId;
  const inquiryCategory = selectedCapability?.category ?? productCategory;

  useEffect(() => {
    if (!resumeDraft) return;

    try {
      const rawDraft = sessionStorage.getItem(INQUIRY_DRAFT_KEY);
      if (!rawDraft) {
        setDraftError("No saved inquiry draft was found.");
        return;
      }

      const parsed: unknown = JSON.parse(rawDraft);
      if (!isMarketplaceInquiryDraft(parsed) || parsed.targetType !== targetType) {
        setDraftError("The saved inquiry draft is invalid.");
        return;
      }

      const hasTarget = parsed.targetId === targetId
        || capabilities.some((option) => option.listingId === parsed.targetId);
      if (!hasTarget) {
        setDraftError("The saved inquiry no longer matches this public listing.");
        return;
      }

      setSelectedCapabilityId(parsed.targetId);
      setQuantity(parsed.quantity);
      setTargetDate(parsed.targetDate);
      setNotes(parsed.notes);
    } catch {
      setDraftError("This browser could not read the saved inquiry draft.");
    }
  }, [capabilities, resumeDraft, targetId, targetType]);

  useEffect(() => {
    if (!state.success) return;
    try {
      sessionStorage.removeItem(INQUIRY_DRAFT_KEY);
    } catch {
      setDraftError("Your inquiry was sent, but this browser could not clear its saved draft.");
    }
  }, [state.success]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (authenticated && accountOptions.length > 0) return;
    event.preventDefault();
    if (authenticated) return;

    const formData = new FormData(event.currentTarget);
    const draft: MarketplaceInquiryDraft = {
      targetId: String(formData.get("targetId") ?? inquiryTargetId),
      targetType,
      quantity: String(formData.get("quantity") ?? ""),
      targetDate: String(formData.get("targetDate") ?? ""),
      productCategory: String(formData.get("productCategory") ?? inquiryCategory),
      notes: String(formData.get("notes") ?? ""),
    };

    try {
      setDraftError("");
      sessionStorage.setItem(INQUIRY_DRAFT_KEY, JSON.stringify(draft));
      const destination = `${returnHref}${returnHref.includes("?") ? "&" : "?"}resumeInquiry=1`;
      router.push(`/login?redirect=${encodeURIComponent(destination)}`);
    } catch {
      setDraftError("This browser cannot save the inquiry draft. Sign in first, then return to this page to request a quote.");
    }
  };

  return (
    <form
      action={authenticated && accountOptions.length > 0 ? formAction : undefined}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <input type="hidden" name="targetId" value={inquiryTargetId} />
      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="productCategory" value={inquiryCategory} />
      {authenticated && accountOptions.length > 0 ? (
        <MarketplaceDropdown
          name="marketplaceAccountId"
          label="Send as"
          value={effectiveAccountId}
          onChange={setSelectedAccountId}
          options={accountOptions.map((account) => ({
            value: account.marketplaceAccountId,
            label: account.displayName,
          }))}
        />
      ) : null}
      {authenticated && accountLoadStatus === "loading" ? (
        <p role="status" className="marketplace-muted text-xs">Loading Marketplace accounts...</p>
      ) : null}
      {authenticated && accountLoadStatus === "error" ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="alert" className="marketplace-error text-xs">
            {accountLoadError || "Marketplace accounts could not be loaded. Please retry."}
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => onRetryAccounts?.()}
            disabled={!onRetryAccounts}
          >
            Retry
          </Button>
        </div>
      ) : null}
      {capabilities.length > 0 ? (
        <MarketplaceDropdown
          label="Product category / capability"
          value={selectedCapabilityId}
          onChange={setSelectedCapabilityId}
          options={capabilities.map((option) => ({
            value: option.listingId,
            label: option.label,
          }))}
        />
      ) : (
        <p className="marketplace-inquiry-category rounded-xl px-3 py-2 text-sm">{productCategory}</p>
      )}
      <Input
        name="quantity"
        label="Required quantity"
        type="number"
        min="0.001"
        step="0.001"
        required
        className="marketplace-input"
        value={quantity}
        onChange={(event) => setQuantity(event.target.value)}
      />
      <Input
        name="targetDate"
        label={dateMode === "month" ? "Target delivery month" : "Target delivery date"}
        type={dateMode}
        className="marketplace-input"
        value={targetDate}
        onChange={(event) => setTargetDate(event.target.value)}
      />
      <Textarea
        name="notes"
        label="Technical notes"
        rows={4}
        maxLength={1800}
        className="marketplace-input"
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
      />
      {!authenticated ? (
        <p className="marketplace-muted text-xs leading-5">Your inquiry draft stays in this browser while you sign in.</p>
      ) : accountLoadStatus === "ready" && accountOptions.length === 0 ? (
        <p className="marketplace-muted text-xs leading-5">
          Connect an approved organization to send a Marketplace inquiry. <Link className="marketplace-link font-semibold underline" href={setupHref}>Open your workspace</Link>
        </p>
      ) : null}
      {state.error ? <p role="alert" className="marketplace-error text-sm">{state.error}</p> : null}
      {draftError ? <p role={state.success ? "status" : "alert"} className="marketplace-error text-sm">{draftError}</p> : null}
      {state.success ? <p role="status" className="marketplace-success text-sm">{state.success}</p> : null}
      <Button
        type="submit"
        className="marketplace-button marketplace-button--primary w-full"
        disabled={pending || (authenticated && (accountLoadStatus !== "ready" || accountOptions.length === 0))}
      >
        {pending ? "Sending request..." : authenticated ? submitLabel : signInLabel}
      </Button>
    </form>
  );
}
