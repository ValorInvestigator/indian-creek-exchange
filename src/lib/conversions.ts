import { hasAnalyticsConsent } from "@/components/ui/CookieConsent";

/**
 * Google Ads conversion tracking, UTM/GCLID attribution persistence,
 * dynamic call-swap refresh, estimator draft storage, and Quote List helpers.
 */

export const ADS_ID = "AW-17995024889";
export const LEAD_CONVERSION_SEND_TO = "AW-17995024889/G9xiCI3Pm4McEPmT2YRD";
export const LEAD_FORM_SEND_TO = LEAD_CONVERSION_SEND_TO;
export const CALL_CONVERSION_SEND_TO = "AW-17995024889/i_5NCITcsd4cEPmT2YRD";
export const TRACKED_PHONE_NUMBER = "(541) 805-1190";

export const MAX_QUOTE_LIST_ITEMS = 20;
export const QUOTE_LIST_STORAGE_KEY = "ice_quote_list";
export const QUOTE_LIST_EVENT = "ice-quote-list-change";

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

export type QuoteListItem = {
  id: string;
  name: string;
  category: string;
  spec: string;
  sizes?: string;
  quantity: string;
  notes?: string;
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
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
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
 * Replaces prior campaign parameters atomically when a new campaign query arrives
 * so stale UTM fields never mix across clicks.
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

  const landingPage = existing.landing_page || window.location.pathname;
  const next: AttributionData = hasUrlCampaignParam
    ? {
        ...fromUrl,
        landing_page: landingPage,
      }
    : {
        ...existing,
        landing_page: landingPage,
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
 * Fire a lead-form conversion with Enhanced Conversions user_data (strictly gated
 * on analytics/ad consent) and a unique transaction_id for deduplication across retries.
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

  if (hasAnalyticsConsent()) {
    const email = normalizeEmail(contact?.email);
    const phone_number = toE164(contact?.phone);

    if (email || phone_number) {
      gtag("set", "user_data", {
        ...(email ? { email } : {}),
        ...(phone_number ? { phone_number } : {}),
      });
    }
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
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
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

function sanitizeQuoteListItem(raw: unknown): QuoteListItem | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return null;
  }
  const r = raw as Record<string, unknown>;
  if (
    typeof r.id !== "string" ||
    typeof r.name !== "string" ||
    typeof r.category !== "string" ||
    typeof r.spec !== "string"
  ) {
    return null;
  }
  const id = r.id.trim().slice(0, 120);
  const name = r.name.trim().slice(0, 160);
  const category = r.category.trim().slice(0, 100);
  const spec = r.spec.trim().slice(0, 300);
  if (!id || !name) return null;

  const sizes =
    typeof r.sizes === "string" && r.sizes.trim()
      ? r.sizes.trim().slice(0, 100)
      : undefined;
  const quantity =
    typeof r.quantity === "string" ? r.quantity.trim().slice(0, 80) : "";
  const notes =
    typeof r.notes === "string" && r.notes.trim()
      ? r.notes.trim().slice(0, 160)
      : undefined;

  return {
    id,
    name,
    category,
    spec,
    ...(sizes ? { sizes } : {}),
    quantity,
    ...(notes ? { notes } : {}),
  };
}

function notifyQuoteListChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(QUOTE_LIST_EVENT));
}

export function loadQuoteList(): QuoteListItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QUOTE_LIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const items: QuoteListItem[] = [];
    const seen = new Set<string>();
    for (const entry of parsed) {
      const clean = sanitizeQuoteListItem(entry);
      if (!clean || seen.has(clean.id)) continue;
      seen.add(clean.id);
      items.push(clean);
      if (items.length >= MAX_QUOTE_LIST_ITEMS) break;
    }
    return items;
  } catch {
    return [];
  }
}

export function saveQuoteList(items: QuoteListItem[]): void {
  if (typeof window === "undefined") return;
  const deduped: QuoteListItem[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const clean = sanitizeQuoteListItem(item);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    deduped.push(clean);
    if (deduped.length >= MAX_QUOTE_LIST_ITEMS) break;
  }
  try {
    window.localStorage.setItem(QUOTE_LIST_STORAGE_KEY, JSON.stringify(deduped));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
  notifyQuoteListChange();
}

export function addQuoteListItem(
  item: Omit<QuoteListItem, "quantity"> & { quantity?: string }
): QuoteListItem[] {
  const existing = loadQuoteList();
  const nextItem = sanitizeQuoteListItem({
    ...item,
    quantity: item.quantity ?? "",
  });
  if (!nextItem) return existing;

  const existingIndex = existing.findIndex((entry) => entry.id === nextItem.id);
  if (existingIndex >= 0) {
    const updated = existing.map((entry, idx) =>
      idx === existingIndex
        ? {
            ...entry,
            quantity: nextItem.quantity || entry.quantity,
            notes: nextItem.notes ?? entry.notes,
          }
        : entry
    );
    saveQuoteList(updated);
    return updated;
  }

  if (existing.length >= MAX_QUOTE_LIST_ITEMS) {
    return existing;
  }

  const next = [...existing, nextItem];
  saveQuoteList(next);
  return next;
}

export function removeQuoteListItem(id: string): QuoteListItem[] {
  const next = loadQuoteList().filter((item) => item.id !== id);
  saveQuoteList(next);
  return next;
}

export function updateQuoteListItem(
  id: string,
  patch: Partial<Pick<QuoteListItem, "quantity" | "notes">>
): QuoteListItem[] {
  const next = loadQuoteList().map((item) => {
    if (item.id !== id) return item;
    const quantity =
      patch.quantity !== undefined
        ? patch.quantity.slice(0, 80)
        : item.quantity;
    const notes =
      patch.notes !== undefined
        ? patch.notes.trim().slice(0, 160) || undefined
        : item.notes;
    return {
      ...item,
      quantity,
      ...(notes ? { notes } : { notes: undefined }),
    };
  });
  saveQuoteList(next);
  return next;
}

export function clearQuoteList(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(QUOTE_LIST_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  notifyQuoteListChange();
}

export function formatQuoteListSummary(items: QuoteListItem[]): string {
  if (items.length === 0) return "";
  const lines = items.map((item) => {
    const parts: string[] = [`- ${item.name} (${item.category})`];
    if (item.quantity.trim()) {
      parts.push(`Qty/Length: ${item.quantity.trim()}`);
    }
    if (item.notes?.trim()) {
      parts.push(`Note: ${item.notes.trim()}`);
    }
    return parts.join(" | ");
  });

  return [
    `Selected Catalog Materials (${items.length} ${items.length === 1 ? "item" : "items"}):`,
    ...lines,
  ].join("\n");
}
