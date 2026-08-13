/**
 * Google Ads conversion tracking helpers.
 *
 * Conversion ID AW-17995024889 is configured in src/app/layout.tsx.
 * Labels below are the live conversion actions in Google Ads account 918-056-3150.
 */

export const LEAD_FORM_SEND_TO = "AW-17995024889/G9xiCI3Pm4McEPmT2YRD";

type Gtag = (...args: unknown[]) => void;

function getGtag(): Gtag | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { gtag?: Gtag }).gtag;
}

/**
 * Normalize a free-text US phone number to E.164 (+15418051190).
 * Google matches enhanced-conversion phone numbers far more reliably in E.164.
 * Returns undefined when the input can't be confidently normalized, so we
 * never send a malformed number.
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

/**
 * Fire a lead-form conversion with enhanced conversions user data.
 *
 * gtag.js hashes email/phone with SHA-256 in the browser before transmission --
 * no raw PII leaves the page. Sending this data lets Google match conversions
 * that its cookie-based tracking misses (different device, blocked cookies,
 * iOS restrictions), which recovers otherwise-invisible leads.
 *
 * Requires "Customer data terms" accepted and enhanced conversions enabled in
 * the Google Ads account, otherwise the user_data payload is simply ignored.
 */
export function fireLeadConversion(user: { email?: string; phone?: string }): void {
  const gtag = getGtag();
  if (!gtag) return;

  const email = normalizeEmail(user.email);
  const phone_number = toE164(user.phone);

  if (email || phone_number) {
    gtag("set", "user_data", {
      ...(email ? { email } : {}),
      ...(phone_number ? { phone_number } : {}),
    });
  }

  gtag("event", "conversion", {
    send_to: LEAD_FORM_SEND_TO,
    value: 1.0,
    currency: "USD",
  });
}
