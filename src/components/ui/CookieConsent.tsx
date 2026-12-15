"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";

const CONSENT_STORAGE_KEY = "ice_cookie_consent";
const CONSENT_EVENT = "ice-consent-change";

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

export default function CookieConsent() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getClientSnapshot,
    getServerSnapshot
  );

  // Honor Global Privacy Control automatically in Google Consent Mode v2
  useEffect(() => {
    if (!isGpcEnabled()) return;
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, "essential");
    } catch {
      // Ignore storage errors
    }
    updateGoogleConsent("essential");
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
  }

  if (consent !== "unset") return null;

  return (
    <div
      role="region"
      aria-label="Cookie preferences"
      className="no-print fixed bottom-20 left-4 right-4 sm:left-auto sm:right-4 lg:bottom-4 z-40 sm:max-w-md bg-forest-900/98 backdrop-blur-md border border-forest-700 text-white rounded-xl p-4 shadow-2xl"
    >
      <p className="text-xs sm:text-sm text-forest-100 leading-relaxed">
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
          className="border border-forest-400 bg-forest-800 hover:bg-forest-700 text-white px-3 py-2 rounded-lg font-[family-name:var(--font-heading)] font-bold text-xs sm:text-sm tracking-wider uppercase transition-colors cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleChoice("all")}
          className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-3 py-2 rounded-lg font-[family-name:var(--font-heading)] font-bold text-xs sm:text-sm tracking-wider uppercase transition-colors cursor-pointer"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
