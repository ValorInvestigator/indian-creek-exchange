"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

const CONSENT_STORAGE_KEY = "ice_cookie_consent";
const CONSENT_EVENT = "ice-consent-change";
const OPEN_PREFS_EVENT = "ice-open-cookie-prefs";

export type ConsentChoice = "all" | "essential" | "unset";
type ConsentSnapshot = ConsentChoice | "pending";

type Gtag = (...args: unknown[]) => void;

function getGtag(): Gtag | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { gtag?: Gtag }).gtag;
}

function isGpcEnabled(): boolean {
  if (typeof navigator === "undefined") return false;
  return Boolean(
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  );
}

function readStoredConsent(): ConsentChoice {
  if (typeof window === "undefined") return "unset";
  if (isGpcEnabled()) return "essential";
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "all" || val === "essential") return val;
    if (window.localStorage.getItem("cookieConsent") === "true") return "all";
  } catch {
    // Storage may be unavailable in private browsing modes
  }
  return "unset";
}

export function hasAnalyticsConsent(): boolean {
  return readStoredConsent() !== "essential";
}

export function openCookiePreferences(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_PREFS_EVENT));
}

function updateGoogleConsent(choice: "all" | "essential"): void {
  const gtag = getGtag();
  if (!gtag) return;
  const state = choice === "all" ? "granted" : "denied";
  gtag("consent", "update", {
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: state,
    analytics_storage: state,
  });
}

function subscribeConsent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function getClientSnapshot(): ConsentSnapshot {
  return readStoredConsent();
}

function getServerSnapshot(): ConsentSnapshot {
  return "pending";
}

function subscribeNoop(): () => void {
  return () => {};
}

function getGpcClientSnapshot(): boolean {
  return isGpcEnabled();
}

function getGpcServerSnapshot(): boolean {
  return false;
}

export function CookiePreferencesButton({
  className = "hover:text-white transition-colors underline-offset-4 hover:underline cursor-pointer",
  label = "Cookie Preferences",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={openCookiePreferences}
      className={className}
    >
      {label}
    </button>
  );
}

export default function CookieConsent() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getClientSnapshot,
    getServerSnapshot
  );
  const gpcActive = useSyncExternalStore(
    subscribeNoop,
    getGpcClientSnapshot,
    getGpcServerSnapshot
  );
  const [manualOpen, setManualOpen] = useState(false);

  // Honor Global Privacy Control dynamically in Google Consent Mode v2 without clobbering localStorage
  useEffect(() => {
    if (!isGpcEnabled()) return;
    updateGoogleConsent("essential");
  }, []);

  // Allow users to reopen cookie preferences anytime from Footer or /privacy
  useEffect(() => {
    const handleOpen = () => setManualOpen(true);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setManualOpen(false);
      }
    };
    window.addEventListener(OPEN_PREFS_EVENT, handleOpen);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener(OPEN_PREFS_EVENT, handleOpen);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handleChoice(choice: "all" | "essential") {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
      window.localStorage.removeItem("cookieConsent");
    } catch {
      // Ignore storage errors
    }
    updateGoogleConsent(choice);
    window.dispatchEvent(new Event(CONSENT_EVENT));
    setManualOpen(false);
  }

  const isVisible =
    consent === "unset" || (consent !== "pending" && manualOpen);

  if (!isVisible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie preferences"
      className="no-print fixed bottom-20 left-4 right-4 sm:left-auto sm:right-4 lg:bottom-4 z-40 sm:max-w-md bg-forest-900/98 backdrop-blur-md border border-forest-700 text-white rounded-xl p-4 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-[family-name:var(--font-heading)] text-xs sm:text-sm font-bold tracking-wider uppercase text-amber-400">
            Cookie &amp; Privacy Preferences
          </p>
          {manualOpen && consent !== "unset" && (
            <p className="text-[11px] text-forest-200 mt-0.5">
              Current setting:{" "}
              <span className="font-semibold text-white">
                {consent === "all" ? "Accept All" : "Essential Only"}
              </span>
            </p>
          )}
        </div>
        {manualOpen && (
          <button
            type="button"
            onClick={() => setManualOpen(false)}
            aria-label="Close cookie preferences"
            className="text-forest-200 hover:text-white p-1 -mr-1 -mt-1 rounded transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {gpcActive && (
        <div className="mt-2.5 rounded-lg bg-forest-800 border border-forest-600 px-3 py-2 text-xs text-forest-100 leading-relaxed">
          <strong className="text-amber-300">
            Global Privacy Control (GPC) Detected:
          </strong>{" "}
          Your browser&apos;s GPC signal is active, so advertising and analytics
          cookies remain turned off automatically while GPC is enabled.
        </div>
      )}

      <p className="mt-2 text-xs sm:text-sm text-forest-100 leading-relaxed">
        We use cookies for site functionality, traffic analytics, and ad
        measurement. Review our{" "}
        <Link
          href="/privacy"
          className="underline text-amber-300 hover:text-amber-200 transition-colors"
        >
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link
          href="/terms"
          className="underline text-amber-300 hover:text-amber-200 transition-colors"
        >
          Terms of Service
        </Link>
        .
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => handleChoice("essential")}
          aria-pressed={consent === "essential"}
          className="border border-forest-400 bg-forest-800 hover:bg-forest-700 text-white px-3 py-2 rounded-lg font-[family-name:var(--font-heading)] font-bold text-xs sm:text-sm tracking-wider uppercase transition-colors cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleChoice("all")}
          disabled={gpcActive}
          aria-pressed={consent === "all"}
          className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-forest-900 px-3 py-2 rounded-lg font-[family-name:var(--font-heading)] font-bold text-xs sm:text-sm tracking-wider uppercase transition-colors cursor-pointer"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
