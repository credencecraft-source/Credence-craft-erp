"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { loadPublicMarketplaceInquiryAccountsAction } from "../_actions/public-marketplace-actions";
import MarketplaceInquiryForm from "./marketplace-inquiry-form";
import styles from "./marketplace-public-theme.module.css";
import type { PublicMarketplaceAccountOption } from "./marketplace-types";

type CapacityEntry = {
  month: string;
  totalCapacity: string | null;
  bookedCapacity: string | null;
  availableCapacity: string | null;
  unit: string | null;
  source: "LEDGER" | "PUBLISHED_LISTING" | "UNLISTED";
};

type AccountLoadStatus = "idle" | "loading" | "ready" | "error";

function monthLabel(value: string) {
  const date = new Date(`${value}-01T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

function formatQuantity(value: string | null, unit: string | null) {
  if (value === null) return "Not listed";
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 }).format(Number(value))}${unit ? ` ${unit}` : ""}`;
}

function getBookedPercentage(entry: CapacityEntry) {
  if (entry.totalCapacity === null || entry.bookedCapacity === null) return null;

  const total = Number(entry.totalCapacity);
  const booked = Number(entry.bookedCapacity);
  if (!Number.isFinite(total) || !Number.isFinite(booked) || total <= 0) return null;

  return Math.min(100, Math.max(0, (booked / total) * 100));
}

export default function FactoryCapacityAvailability({
  capacity,
  targetId,
  authenticated,
  accounts: initialAccounts,
  setupHref,
  returnHref,
  resumeInquiry,
  resumeCapacityMonth,
}: {
  capacity: CapacityEntry[];
  targetId: string;
  authenticated: boolean;
  accounts: PublicMarketplaceAccountOption[];
  setupHref: string;
  returnHref: string;
  resumeInquiry: boolean;
  resumeCapacityMonth: string | null;
}) {
  const initialMonth = resumeInquiry
    && resumeCapacityMonth
    && capacity.some((entry) => entry.month === resumeCapacityMonth)
    ? resumeCapacityMonth
    : null;
  const [selectedMonth, setSelectedMonth] = useState<string | null>(initialMonth);
  const [accounts, setAccounts] = useState(initialAccounts);
  const [accountLoadStatus, setAccountLoadStatus] = useState<AccountLoadStatus>(
    initialAccounts.length > 0
      ? "ready"
      : initialMonth && authenticated
        ? "loading"
        : "idle",
  );
  const [accountLoadError, setAccountLoadError] = useState("");
  const accountRequestInFlight = useRef(false);
  const accountsFetched = useRef(initialAccounts.length > 0);
  const headingId = useId();
  const activeEntry = capacity.find((entry) => entry.month === selectedMonth) ?? null;

  const loadAccounts = useCallback(() => {
    if (!authenticated || accountsFetched.current || accountRequestInFlight.current) return;

    accountRequestInFlight.current = true;
    setAccountLoadStatus("loading");
    setAccountLoadError("");

    void loadPublicMarketplaceInquiryAccountsAction()
      .then((result) => {
        if (result.error) {
          setAccountLoadError(result.error);
          setAccountLoadStatus("error");
          return;
        }

        setAccounts(result.accounts ?? []);
        accountsFetched.current = true;
        setAccountLoadStatus("ready");
      })
      .catch(() => {
        setAccountLoadError("Marketplace accounts could not be loaded. Please retry.");
        setAccountLoadStatus("error");
      })
      .finally(() => {
        accountRequestInFlight.current = false;
      });
  }, [authenticated]);

  useEffect(() => {
    if (!initialMonth || !authenticated || accountRequestInFlight.current) return;

    accountRequestInFlight.current = true;
    void loadPublicMarketplaceInquiryAccountsAction()
      .then((result) => {
        if (result.error) {
          setAccountLoadError(result.error);
          setAccountLoadStatus("error");
          return;
        }

        setAccounts(result.accounts ?? []);
        accountsFetched.current = true;
        setAccountLoadStatus("ready");
      })
      .catch(() => {
        setAccountLoadError("Marketplace accounts could not be loaded. Please retry.");
        setAccountLoadStatus("error");
      })
      .finally(() => {
        accountRequestInFlight.current = false;
      });
  }, [authenticated, initialMonth]);

  const openRequest = (month: string) => {
    setSelectedMonth(month);
    if (accountLoadStatus === "idle" || accountLoadStatus === "error") loadAccounts();
  };
  const closeRequest = () => setSelectedMonth(null);
  const month = activeEntry ? monthLabel(activeEntry.month) : "";
  const inquiryReturnHref = activeEntry
    ? `${returnHref}?capacityMonth=${encodeURIComponent(activeEntry.month)}`
    : returnHref;

  return (
    <>
      <div className="space-y-3">
        {capacity.map((entry) => {
          const listed = entry.source !== "UNLISTED";
          const bookedPercentage = getBookedPercentage(entry);

          return (
            <article key={entry.month} className="marketplace-capacity-row rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold">{monthLabel(entry.month)}</h3>
                <Badge className={listed ? "marketplace-badge marketplace-badge--verified" : "marketplace-badge"}>
                  {entry.source === "LEDGER"
                    ? "Ledger updated"
                    : entry.source === "PUBLISHED_LISTING"
                      ? "Listing capacity"
                      : "Capacity not listed"}
                </Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="marketplace-muted text-xs">Total</dt>
                  <dd className="marketplace-text mt-1 font-semibold">{formatQuantity(entry.totalCapacity, entry.unit)}</dd>
                </div>
                <div>
                  <dt className="marketplace-muted text-xs">Booked</dt>
                  <dd className="marketplace-text mt-1 font-semibold">{formatQuantity(entry.bookedCapacity, entry.unit)}</dd>
                </div>
                <div>
                  <dt className="marketplace-forest text-xs font-semibold">Free</dt>
                  <dd className="marketplace-forest mt-1 font-semibold">{formatQuantity(entry.availableCapacity, entry.unit)}</dd>
                </div>
              </dl>
              {bookedPercentage !== null ? (
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="marketplace-muted">Booked vs available capacity</span>
                    <span className="marketplace-text font-semibold">
                      {Math.round(bookedPercentage)}% booked · {Math.round(100 - bookedPercentage)}% available
                    </span>
                  </div>
                  <div
                    className="marketplace-capacity-track flex h-3 overflow-hidden rounded-full"
                    role="progressbar"
                    aria-label={`${monthLabel(entry.month)} booked versus available capacity`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(bookedPercentage)}
                    aria-valuetext={`${formatQuantity(entry.bookedCapacity, entry.unit)} booked of ${formatQuantity(entry.totalCapacity, entry.unit)}`}
                  >
                    <span className="marketplace-capacity-segment--booked block h-full" style={{ width: `${bookedPercentage}%` }} />
                    <span className="marketplace-capacity-segment--available block h-full" style={{ width: `${100 - bookedPercentage}%` }} />
                  </div>
                  <div className="flex justify-between gap-3 text-xs">
                    <span className="marketplace-capacity-booked-label">Booked: {formatQuantity(entry.bookedCapacity, entry.unit)}</span>
                    <span className="marketplace-text">Available: {formatQuantity(entry.availableCapacity, entry.unit)}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="marketplace-muted">Booked vs available capacity</span>
                    <span className="marketplace-text font-semibold">Breakdown not listed</span>
                  </div>
                  <div
                    className="marketplace-capacity-track marketplace-capacity-track--unknown h-3 overflow-hidden rounded-full"
                    role="img"
                    aria-label={`${monthLabel(entry.month)} booked versus available capacity breakdown not listed`}
                  />
                  <div className="flex justify-between gap-3 text-xs">
                    <span className="marketplace-capacity-booked-label">Booked: {formatQuantity(entry.bookedCapacity, entry.unit)}</span>
                    <span className="marketplace-text">Available: {formatQuantity(entry.availableCapacity, entry.unit)}</span>
                  </div>
                  {entry.source === "PUBLISHED_LISTING" ? (
                    <p className="marketplace-muted text-xs">Booked capacity is not listed for this month.</p>
                  ) : null}
                </div>
              )}
              <div className="mt-4 flex justify-end">
                <Button
                  type="button"
                  className="marketplace-button marketplace-button--primary"
                  onClick={() => openRequest(entry.month)}
                >
                  Block Capacity
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      <Modal
        open={Boolean(activeEntry)}
        onClose={closeRequest}
        ariaLabelledBy={headingId}
        size="square"
        className={styles.modalShell}
      >
        {activeEntry ? (
          <div data-marketplace-theme="atelier-gold" className={`${styles.themeScope} space-y-5 p-6`}>
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="marketplace-eyebrow">Capacity request</p>
                <h2 id={headingId} className="marketplace-section-heading mt-2 text-xl">Request to block capacity</h2>
                <p className="marketplace-muted mt-1 text-sm">{month}</p>
              </div>
              <Button type="button" variant="secondary" onClick={closeRequest}>Close</Button>
            </header>
            <p className="marketplace-muted text-sm leading-6">
              This sends a request to the factory. Capacity is not reserved unless the factory confirms it.
            </p>
            <MarketplaceInquiryForm
              key={activeEntry.month}
              targetId={targetId}
              targetType="LISTING"
              authenticated={authenticated}
              accounts={accounts}
              setupHref={setupHref}
              returnHref={inquiryReturnHref}
              dateMode="month"
              productCategory={`CAPACITY BLOCK REQUEST - ${activeEntry.month}`}
              initialTargetDate={activeEntry.month}
              accountLoadStatus={accountLoadStatus}
              accountLoadError={accountLoadError}
              onRetryAccounts={loadAccounts}
              resumeDraft={resumeInquiry}
              submitLabel="Send capacity request"
              signInLabel="Sign in to send request"
            />
          </div>
        ) : null}
      </Modal>
    </>
  );
}
