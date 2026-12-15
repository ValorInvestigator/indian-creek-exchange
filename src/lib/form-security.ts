import { createHash, randomUUID } from "crypto";

/**
 * Shared input hardening, origin verification, payload parsing, honeypot
 * checks, distributed Upstash Redis rate limiting, Cloudflare Turnstile
 * verification, and bounded in-memory rate-limiting fallback for API routes.
 */

const PROD_HOSTS = new Set([
  "indian-creek-exchange.com",
  "www.indian-creek-exchange.com",
]);

const PROJECT_VERCEL_HOST_RE =
  /^indian-creek-exchange(?:-[a-z0-9-]+)?\.vercel\.app$/;

const UPSTASH_ATOMIC_INCR_LUA =
  "local c = redis.call('INCR', KEYS[1]); if c == 1 then redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1])) end; return c";

function normalizeHost(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  return trimmed.replace(/^https?:\/\//, "").split("/")[0]?.split(":")[0] || null;
}

function getAllowedVercelPreviewHosts(): Set<string> {
  const hosts = new Set<string>();
  const vercelUrl = normalizeHost(process.env.VERCEL_URL);
  const branchUrl = normalizeHost(process.env.VERCEL_BRANCH_URL);
  if (vercelUrl) hosts.add(vercelUrl);
  if (branchUrl) hosts.add(branchUrl);
  return hosts;
}

function isAllowedHostname(
  hostname: string,
  protocol: string,
  allowTestExampleInNonProd = false
): boolean {
  const lower = hostname.toLowerCase();
  const isHttps = protocol === "https:";

  if (isHttps && PROD_HOSTS.has(lower)) {
    return true;
  }

  if (
    isHttps &&
    (getAllowedVercelPreviewHosts().has(lower) ||
      PROJECT_VERCEL_HOST_RE.test(lower))
  ) {
    return true;
  }

  if (process.env.NODE_ENV !== "production") {
    if (lower === "localhost" || lower === "127.0.0.1") {
      return true;
    }
    if (allowTestExampleInNonProd && lower === "example.com") {
      return true;
    }
  }

  return false;
}

function isAllowedOriginOrReferer(rawHeader: string): boolean {
  try {
    const url = new URL(rawHeader);
    return isAllowedHostname(url.hostname, url.protocol, false);
  } catch {
    return false;
  }
}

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
 * Enforces phone-like characters with optional x/ext suffix and 10-15 ASCII
 * digits BEFORE any extension, preventing HTML entity digit inflation bypasses.
 */
export function isValidPhone(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 35) return false;
  if (!/^[0-9\s()+\-.]+(?:\s*(?:x|ext\.?)\s*\d{1,6})?$/i.test(trimmed)) {
    return false;
  }
  const mainNumber = trimmed.replace(/\s*(?:x|ext\.?)\s*\d{1,6}$/i, "");
  const digits = mainNumber.replace(/[^0-9]/g, "");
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
 * Verify request Content-Type and origin/referer headers to mitigate cross-site CSRF.
 */
export function verifyRequestOrigin(
  request: Request,
  options?: { allowMultipart?: boolean; requireOriginInProd?: boolean }
): boolean {
  const contentType = (request.headers.get("content-type") ?? "").trim();
  const isJson = /^application\/json(?:\s*;|$)/i.test(contentType);
  const isMultipart =
    Boolean(options?.allowMultipart) &&
    /^multipart\/form-data(?:\s*;|$)/i.test(contentType);

  if (!isJson && !isMultipart) {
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

  const origin = request.headers.get("origin")?.trim();
  if (origin) {
    return isAllowedOriginOrReferer(origin);
  }

  const referer = request.headers.get("referer")?.trim();
  if (referer) {
    return isAllowedOriginOrReferer(referer);
  }

  if (options?.requireOriginInProd && process.env.NODE_ENV === "production") {
    return false;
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
    return {
      ok: false,
      status: 400,
      error: "Request body must be a JSON object.",
    };
  }

  return { ok: true, data: parsed as Record<string, unknown> };
}

/**
 * Honeypot check supporting the non-autofill `ice_hp_confirm` field
 * as well as legacy `company_fax` and `website` fields.
 */
export function isBotSubmission(body: Record<string, unknown>): boolean {
  const confirmTrap = body.ice_hp_confirm;
  const faxTrap = body.company_fax;
  const websiteTrap = body.website;

  const triggered =
    (typeof confirmTrap === "string" && confirmTrap.trim().length > 0) ||
    (typeof faxTrap === "string" && faxTrap.trim().length > 0) ||
    (typeof websiteTrap === "string" && websiteTrap.trim().length > 0);

  if (triggered) {
    console.warn("[anti-spam] Honeypot triggered");
  }

  return triggered;
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_TRACKED_KEYS = 2000;
const hits = new Map<string, number[]>();

/**
 * Extract the best-effort client IP from Vercel / reverse-proxy headers.
 */
export function extractClientIp(request: Request): string | null {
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
 * Produce a SHA-256 hex digest of an IP string so raw visitor IPs are never
 * stored in external Redis rate-limit keys.
 */
export function hashIp(ip: string): string {
  return createHash("sha256").update(ip.trim()).digest("hex");
}

/**
 * Return true when both Upstash Redis REST credentials are configured.
 */
export function isUpstashConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

/**
 * Return true when both Turnstile public site key and server secret key are set.
 * Checking both prevents locking out users if only one env var is provisioned.
 */
export function isTurnstileServerConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() &&
      process.env.TURNSTILE_SECRET_KEY?.trim()
  );
}

/**
 * Bounded LRU per-IP rate limiter (in-memory fallback).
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

async function runUpstashAtomicIncrement(
  baseUrl: string,
  token: string,
  key: string,
  windowSec: number
): Promise<number> {
  const endpoint = baseUrl.replace(/\/+$/, "");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      "EVAL",
      UPSTASH_ATOMIC_INCR_LUA,
      "1",
      key,
      String(Math.max(1, Math.floor(windowSec))),
    ]),
    signal: AbortSignal.timeout(2500),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Upstash HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    result?: unknown;
    error?: unknown;
  };

  if (payload.error) {
    throw new Error("Upstash returned an evaluation error");
  }

  const count =
    typeof payload.result === "number"
      ? payload.result
      : Number(payload.result);

  if (!Number.isFinite(count) || count < 0) {
    throw new Error("Upstash returned an invalid counter value");
  }

  return count;
}

/**
 * Distributed atomic Upstash Redis rate limiter with optional global daily cap
 * and configurable fail-closed vs local-fallback behavior.
 */
export async function checkDistributedRateLimit(options: {
  request: Request;
  bucket: string;
  limit: number;
  windowSec: number;
  failClosed?: boolean;
  globalDailyLimit?: number;
}): Promise<{
  allowed: boolean;
  remaining: number;
  reason?: "rate_limited" | "global_cap" | "unavailable";
}> {
  const { request, bucket, limit, windowSec, failClosed, globalDailyLimit } =
    options;

  if (!isUpstashConfigured()) {
    if (failClosed) {
      return { allowed: false, remaining: 0, reason: "unavailable" };
    }
    if (isRateLimited(request)) {
      return { allowed: false, remaining: 0, reason: "rate_limited" };
    }
    return { allowed: true, remaining: Math.max(0, limit - 1) };
  }

  const url = process.env.UPSTASH_REDIS_REST_URL!.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!.trim();
  const safeBucket = bucket.replace(/[^a-zA-Z0-9_-]/g, "") || "default";
  const ip = extractClientIp(request);

  try {
    let perIpRemaining = limit;

    if (ip) {
      const ipKey = `ice:rl:${safeBucket}:${hashIp(ip)}`;
      const count = await runUpstashAtomicIncrement(
        url,
        token,
        ipKey,
        windowSec
      );
      if (count > limit) {
        return { allowed: false, remaining: 0, reason: "rate_limited" };
      }
      perIpRemaining = Math.max(0, limit - count);
    } else if (failClosed) {
      const unknownKey = `ice:rl:${safeBucket}:${hashIp("unknown-client")}`;
      const count = await runUpstashAtomicIncrement(
        url,
        token,
        unknownKey,
        windowSec
      );
      if (count > limit) {
        return { allowed: false, remaining: 0, reason: "rate_limited" };
      }
      perIpRemaining = Math.max(0, limit - count);
    }

    if (typeof globalDailyLimit === "number" && globalDailyLimit > 0) {
      const dayKey = new Date().toISOString().slice(0, 10);
      const globalKey = `ice:rl:global:${safeBucket}:${dayKey}`;
      const globalCount = await runUpstashAtomicIncrement(
        url,
        token,
        globalKey,
        90000
      );
      if (globalCount > globalDailyLimit) {
        return { allowed: false, remaining: 0, reason: "global_cap" };
      }
      const globalRemaining = Math.max(0, globalDailyLimit - globalCount);
      perIpRemaining = Math.min(perIpRemaining, globalRemaining);
    }

    return { allowed: true, remaining: perIpRemaining };
  } catch {
    console.error("[rate-limit] Upstash check failed");
    if (failClosed) {
      return { allowed: false, remaining: 0, reason: "unavailable" };
    }
    if (isRateLimited(request)) {
      return { allowed: false, remaining: 0, reason: "rate_limited" };
    }
    return { allowed: true, remaining: Math.max(0, limit - 1) };
  }
}

/**
 * Server-side Cloudflare Turnstile siteverify check with action & hostname binding.
 */
export async function verifyTurnstileToken(options: {
  token: unknown;
  request: Request;
  expectedAction: "quote" | "specialty" | "visualizer";
  requireConfigured?: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const { token, request, expectedAction, requireConfigured } = options;

  if (!isTurnstileServerConfigured()) {
    if (requireConfigured) {
      return { ok: false, error: "Bot protection is not configured." };
    }
    return { ok: true };
  }

  if (typeof token !== "string") {
    return {
      ok: false,
      error: "Please complete the verification check and try again.",
    };
  }

  const trimmedToken = token.trim();
  if (!trimmedToken || trimmedToken.length > 2048) {
    return {
      ok: false,
      error: "Please complete the verification check and try again.",
    };
  }

  const secret = process.env.TURNSTILE_SECRET_KEY!.trim();
  const remoteip = extractClientIp(request);

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          secret,
          response: trimmedToken,
          ...(remoteip ? { remoteip } : {}),
          idempotency_key: randomUUID(),
        }),
        signal: AbortSignal.timeout(5000),
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Turnstile HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };

    if (data.success !== true) {
      return {
        ok: false,
        error: "Verification expired or failed. Please try again.",
      };
    }

    if (data.action && data.action !== expectedAction) {
      return {
        ok: false,
        error: "Verification action mismatch. Please try again.",
      };
    }

    if (typeof data.hostname === "string" && data.hostname.trim()) {
      const validHost = isAllowedHostname(
        data.hostname.trim(),
        "https:",
        true
      );
      if (!validHost) {
        return {
          ok: false,
          error: "Verification hostname mismatch. Please try again.",
        };
      }
    }

    return { ok: true };
  } catch {
    console.error("[turnstile] Siteverify request failed");
    if (requireConfigured) {
      return {
        ok: false,
        error: "Verification service is temporarily unavailable.",
      };
    }
    return { ok: true };
  }
}
