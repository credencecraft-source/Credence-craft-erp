"use client";

import { useState } from "react";
import { Building2, X } from "lucide-react";

import Msg91MobileOtpWidget from "@/components/auth/msg91-mobile-otp-widget";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { getMarketplacePostAuthDestination } from "./marketplace-post-auth-navigation";
import styles from "./marketplace-public-theme.module.css";

type EmailOtpPrompt = {
  mobileNumber: string;
  emailHint: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readJsonResponse(response: Response) {
  const text = await response.text();
  if (!text) return {};

  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error("Unexpected server response. Please try again.");
  }
  if (!isRecord(payload)) {
    throw new Error("Unexpected server response. Please try again.");
  }
  return payload;
}

function responseError(payload: Record<string, unknown>, fallback: string) {
  return typeof payload.error === "string" ? payload.error : fallback;
}

export default function FactoryProfileSignInDialog() {
  const [open, setOpen] = useState(false);
  const [emailOtpPrompt, setEmailOtpPrompt] = useState<EmailOtpPrompt | null>(null);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpBusy, setEmailOtpBusy] = useState(false);
  const [emailOtpMessage, setEmailOtpMessage] = useState("");

  function closeDialog() {
    setOpen(false);
    setEmailOtpPrompt(null);
    setEmailOtp("");
    setEmailOtpMessage("");
  }

  async function verifyMobileOtp(accessToken: string) {
    const response = await fetch("/api/auth/mobile-otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken }),
    });
    const payload = await readJsonResponse(response);
    if (!response.ok) {
      throw new Error(responseError(payload, "Mobile authentication failed."));
    }

    window.location.assign(
      getMarketplacePostAuthDestination(
        typeof payload.redirectTo === "string" ? payload.redirectTo : null,
      ),
    );
  }

  async function verifyEmailOtp() {
    if (!emailOtpPrompt) return;

    setEmailOtpBusy(true);
    setEmailOtpMessage("");
    try {
      const response = await fetch("/api/auth/mobile-otp/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          mobileNumber: emailOtpPrompt.mobileNumber,
          otp: emailOtp.trim(),
        }),
      });
      const payload = await readJsonResponse(response);
      if (!response.ok) {
        throw new Error(responseError(payload, "Email OTP verification failed."));
      }

      window.location.assign(
        getMarketplacePostAuthDestination(
          typeof payload.redirectTo === "string" ? payload.redirectTo : null,
        ),
      );
    } catch (error) {
      setEmailOtpMessage(
        error instanceof Error
          ? error.message
          : "Email OTP verification failed. Please try again.",
      );
    } finally {
      setEmailOtpBusy(false);
    }
  }

  return (
    <>
      <Button
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="marketplace-profile-signin rounded-xl px-4 py-2 text-sm font-semibold"
      >
        Sign in
      </Button>
      <Modal
        open={open}
        onClose={closeDialog}
        ariaLabelledBy="marketplace-sign-in-title"
        ariaDescribedBy="marketplace-sign-in-description"
        size="square"
      >
        <div className={`${styles.themeScope} ${styles.marketplaceAuthContent}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="marketplace-brand-mark flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="marketplace-eyebrow">Marketplace</p>
                <h2
                  id="marketplace-sign-in-title"
                  className="marketplace-text mt-1 text-lg font-semibold leading-6"
                >
                  Sign in or create an account
                </h2>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Close sign-in dialog"
              onClick={closeDialog}
              className="h-9 w-9 shrink-0 rounded-full p-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <p
            id="marketplace-sign-in-description"
            className="marketplace-muted mt-4 text-sm leading-6"
          >
            Use your mobile number to continue to your Marketplace workspace.
          </p>

          <div className="mt-6">
            {emailOtpPrompt ? (
              <div className="space-y-4">
                <p
                  className="rounded-xl border border-[var(--erp-border)] bg-[var(--erp-brand-soft)] px-4 py-3 text-sm leading-6 text-[var(--erp-text)]"
                  role="status"
                >
                  This number is already registered. Enter the code sent to{" "}
                  <span className="font-semibold">{emailOtpPrompt.emailHint}</span>.
                </p>
                <Input
                  label="Email OTP"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={emailOtp}
                  onChange={(event) =>
                    setEmailOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="6-digit code"
                  disabled={emailOtpBusy}
                  className="min-h-11 text-sm"
                />
                {emailOtpMessage ? (
                  <p className="text-sm text-[var(--erp-danger)]" role="alert">
                    {emailOtpMessage}
                  </p>
                ) : null}
                <div className="space-y-2">
                  <Button
                    onClick={verifyEmailOtp}
                    disabled={emailOtpBusy || emailOtp.length !== 6}
                    className="w-full py-2.5 text-sm font-semibold"
                  >
                    {emailOtpBusy ? "Verifying..." : "Verify and continue"}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setEmailOtpPrompt(null);
                      setEmailOtp("");
                      setEmailOtpMessage("");
                    }}
                    disabled={emailOtpBusy}
                    className="w-full text-sm"
                  >
                    Use another mobile number
                  </Button>
                </div>
              </div>
            ) : (
              <Msg91MobileOtpWidget
                checkAccountBeforeSend
                submitLabel="Continue"
                onVerified={verifyMobileOtp}
                onEmailOtpRequired={(mobileNumber, emailHint) => {
                  setEmailOtpPrompt({ mobileNumber, emailHint });
                  setEmailOtp("");
                  setEmailOtpMessage("");
                }}
              />
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
