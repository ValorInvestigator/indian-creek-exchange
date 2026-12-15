/**
 * Google Ads conversion tracking, UTM/GCLID attribution persistence,
 * dynamic call-swap refresh, and estimator draft storage helpers.
 */

export const ADS_ID = "AW-17995024889";
export const LEAD_CONVERSION_SEND_TO = "AW-17995024889/G9xiCI3Pm4McEPmT2YRD";
export const LEAD_FORM_SEND_TO = LEAD_CONVERSION_SEND_TO;
export const CALL_CONVERSION_SEND_TO = "AW-17995024889/i_5NCITcsd4cEPmT2YRD";
export const TRACKED_PHONE_NUMBER = "(541) 805-1190";

const ATTRIBUTION_STORAGE_KEY = "ice_attribution";
const ESTIMATOR_DRAFT_STORAGE_KEY = "ice_estimator_draft";

export type AttributionData = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  gclid?: string;
  landing_page?: string;
};

export type EstimatorDraft = {
  projectType: string;
  summary: string;
  title: string;
};

type Gtag = (...args: unknown[]) => void;

function getGtag(): Gtag | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { gtag?: Gtag }).gtag;
}

const ATTRIBUTION_PARAM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
] as const;

/**
 * Retrieve persisted campaign attribution (UTM parameters, GCLID, initial landing page)
 * from sessionStorage safely across SSR and restricted storage environments.
 */
export function getStoredAttribution(): AttributionData {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const record = parsed as Record<string, unknown>;
    const result: AttributionData = {};
    for (const key of [...ATTRIBUTION_PARAM_KEYS, "landing_page"] as const) {
      const value = record[key];
      if (typeof value === "string" && value.trim()) {
        result[key] = value.trim();
      }
    }
    return result;
  } catch {
    return {};
  }
}

/**
 * Capture UTM parameters, GCLID, and initial landing page from the current URL
 * and persist them in sessionStorage so attribution survives multi-page navigation.
 */
export function persistAttributionFromUrl(): AttributionData {
  if (typeof window === "undefined") return {};
  const existing = getStoredAttribution();
  const params = new URLSearchParams(window.location.search);

  let hasUrlCampaignParam = false;
  const fromUrl: AttributionData = {};

  for (const key of ATTRIBUTION_PARAM_KEYS) {
    const value = params.get(key)?.trim();
    if (value) {
      fromUrl[key] = value.slice(0, 200);
      hasUrlCampaignParam = true;
    }
  }

  const next: AttributionData = {
    ...existing,
    ...(hasUrlCampaignParam ? fromUrl : {}),
    landing_page: existing.landing_page || window.location.pathname,
  };

  if (hasUrlCampaignParam || !existing.landing_page) {
    try {
      window.sessionStorage.setItem(
        ATTRIBUTION_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage quota or private-browsing errors
    }
  }

  return next;
}

/**
 * Re-run Google Ads dynamic call-conversion number swap after SPA navigation
 * so tel: links rendered on newly navigated routes are eligible for call tracking.
 */
export function refreshCallConversionSwap(): void {
  const gtag = getGtag();
  if (!gtag) return;
  gtag("config", CALL_CONVERSION_SEND_TO, {
    phone_conversion_number: TRACKED_PHONE_NUMBER,
  });
}

/**
 * Normalize a free-text US phone number to E.164 (+15418051190).
 * Returns undefined when the input cannot be confidently normalized.
 */
export function toE164(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return undefined;
}

function normalizeEmail(raw: string | undefined): string | undefined {
  const email = raw?.trim().toLowerCase();
  return email && email.includes("@") ? email : undefined;
}

function createTransactionId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `ice_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Fire a lead-form conversion with Enhanced Conversions user_data and a unique
 * transaction_id for deduplication across retries.
 */
export function fireLeadConversion(
  contact?: { email?: string; phone?: string },
  options?: {
    value?: number;
    transactionId?: string;
    leadType?: "quote" | "specialty";
  }
): void {
  const gtag = getGtag();
  if (!gtag) return;

  const email = normalizeEmail(contact?.email);
  const phone_number = toE164(contact?.phone);

  if (email || phone_number) {
    gtag("set", "user_data", {
      ...(email ? { email } : {}),
      ...(phone_number ? { phone_number } : {}),
    });
  }

  const value =
    options?.value ?? (options?.leadType === "specialty" ? 500 : 100);
  const transaction_id = options?.transactionId || createTransactionId();

  gtag("event", "conversion", {
    send_to: LEAD_CONVERSION_SEND_TO,
    value,
    currency: "USD",
    transaction_id,
  });
}

/**
 * Persist an estimator calculation draft so the /quote page can prefill
 * the customer's project type and material takeoff automatically.
 */
export function saveEstimatorDraft(draft: EstimatorDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      ESTIMATOR_DRAFT_STORAGE_KEY,
      JSON.stringify(draft)
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadEstimatorDraft(): EstimatorDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ESTIMATOR_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    const record = parsed as Record<string, unknown>;
    if (
      typeof record.projectType === "string" &&
      typeof record.summary === "string" &&
      typeof record.title === "string"
    ) {
      return {
        projectType: record.projectType,
        summary: record.summary,
        title: record.title,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearEstimatorDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(ESTIMATOR_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
