/**
 * Shared input hardening, origin verification, payload parsing, honeypot
 * checks, and bounded in-memory rate limiting for API routes.
 */

/** Escape HTML entities to prevent injection in HTML email templates. */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Trim, length-cap, and HTML-escape a string for safe interpolation in HTML emails. */
export function sanitizeHtml(val: unknown, maxLen = 500): string {
  if (typeof val !== "string") return "";
  return escapeHtml(val.trim().slice(0, maxLen));
}

/** Backwards-compatible alias for sanitizeHtml. */
export const sanitize = sanitizeHtml;

/**
 * Trim, strip CR/LF and control characters, collapse whitespace, and length-cap
 * without introducing HTML entities so email subjects render naturally.
 */
export function sanitizeHeader(val: unknown, maxLen = 120): string {
  if (typeof val !== "string") return "";
  return val
    .replace(/[\r\n\x00-\x1f\x7f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Normalize line endings, strip non-printable control characters, and length-cap
 * for clean plain-text email fallback bodies.
 */
export function sanitizePlainText(val: unknown, maxLen = 2000): string {
  if (typeof val !== "string") return "";
  return val
    .replace(/\r\n?/g, "\n")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "")
    .trim()
    .slice(0, maxLen);
}

/**
 * Validate a raw phone input BEFORE escaping.
 * Enforces 10-15 ASCII digits and phone-like characters only, preventing HTML
 * entity digit inflation bypasses (e.g. "&#039;").
 */
export function isValidPhone(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 35) return false;
  if (!/^[0-9\s()+\-.extEXT]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/[^0-9]/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

/**
 * Validate a raw email address BEFORE escaping with RFC-5321 length limits
 * and strict rejection of header-injection characters.
 */
export function isValidEmail(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 254) return false;
  if (/[\r\n\x00-\x1f\x7f<> ]/.test(trimmed)) return false;
  const atIndex = trimmed.indexOf("@");
  if (atIndex < 1 || atIndex > 64) return false;
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(
    trimmed
  );
}

/**
 * Verify request Content-Type and origin headers to mitigate cross-site CSRF.
 */
export function verifyRequestOrigin(request: Request): boolean {
  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  if (!contentType.startsWith("application/json")) {
    return false;
  }

  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (
    secFetchSite &&
    secFetchSite !== "same-origin" &&
    secFetchSite !== "same-site" &&
    secFetchSite !== "none"
  ) {
    return false;
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const url = new URL(origin);
      const hostname = url.hostname.toLowerCase();
      const isProdDomain =
        (hostname === "indian-creek-exchange.com" ||
          hostname === "www.indian-creek-exchange.com") &&
        url.protocol === "https:";
      const isVercelPreview =
        hostname.endsWith(".vercel.app") && url.protocol === "https:";
      const isLocalDev =
        process.env.NODE_ENV !== "production" &&
        (hostname === "localhost" || hostname === "127.0.0.1");

      if (!isProdDomain && !isVercelPreview && !isLocalDev) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

/**
 * Read and parse a JSON object body with an explicit byte-size limit.
 */
export async function parseJsonBody(
  request: Request,
  maxBytes = 16384
): Promise<
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: 400 | 413; error: string }
> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "Request payload is too large.",
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return { ok: false, status: 400, error: "Unable to read request body." };
  }

  if (new TextEncoder().encode(rawText).byteLength > maxBytes) {
    return { ok: false, status: 413, error: "Request payload is too large." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON payload." };
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return { ok: false, status: 400, error: "Request body must be a JSON object." };
  }

  return { ok: true, data: parsed as Record<string, unknown> };
}

/**
 * Honeypot check supporting both the non-autofill `company_fax` field
 * and legacy `website` field.
 */
export function isBotSubmission(body: Record<string, unknown>): boolean {
  const faxTrap = body.company_fax;
  const websiteTrap = body.website;
  return (
    (typeof faxTrap === "string" && faxTrap.trim().length > 0) ||
    (typeof websiteTrap === "string" && websiteTrap.trim().length > 0)
  );
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_TRACKED_KEYS = 2000;
const hits = new Map<string, number[]>();

function extractClientIp(request: Request): string | null {
  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const ip = vercelForwarded.split(",")[0]?.trim();
    if (ip) return ip;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const ip = parts[parts.length - 1];
    if (ip) return ip;
  }

  return null;
}

/**
 * Bounded LRU per-IP rate limiter.
 * Returns true when the caller has exceeded MAX_PER_WINDOW requests within WINDOW_MS.
 * If no client IP header is present, returns false rather than grouping anonymous
 * traffic into a shared bucket.
 */
export function isRateLimited(request: Request): boolean {
  const ip = extractClientIp(request);
  if (!ip) return false;

  const now = Date.now();
  const existing = hits.get(ip) ?? [];
  const recent = existing.filter((timestamp) => now - timestamp < WINDOW_MS);

  // Refresh LRU position
  hits.delete(ip);

  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }

  recent.push(now);
  hits.set(ip, recent);

  // Evict expired entries and enforce hard key bound
  if (hits.size > MAX_TRACKED_KEYS) {
    for (const [key, timestamps] of hits) {
      if (timestamps.every((t) => now - t >= WINDOW_MS)) {
        hits.delete(key);
      }
      if (hits.size <= MAX_TRACKED_KEYS) break;
    }
    while (hits.size > MAX_TRACKED_KEYS) {
      const oldestKey = hits.keys().next().value;
      if (oldestKey === undefined) break;
      hits.delete(oldestKey);
    }
  }

  return false;
}
