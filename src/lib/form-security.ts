/**
 * Shared input hardening for the quote and specialty-order API routes.
 *
 * Both routes interpolate user input into an outbound HTML email AND fire a
 * Google Ads conversion on success, so unescaped input is both an email-injection
 * risk and a way for a spam wave to corrupt Smart Bidding data.
 */

/** Escape HTML entities to prevent injection in email content */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Trim, length-cap, and escape a string input */
export function sanitize(val: unknown, maxLength = 500): string {
  if (typeof val !== "string") return "";
  return escapeHtml(val.trim().slice(0, maxLength));
}

/**
 * Honeypot check. The forms render a visually hidden field that real users
 * never see and never fill; most naive bots fill every input they find.
 * A filled honeypot means "bot" -- the caller should return a fake success so
 * the bot doesn't learn it was caught (and so no conversion fires).
 */
export function isBotSubmission(body: Record<string, unknown>): boolean {
  const trap = body.website;
  return typeof trap === "string" && trap.trim().length > 0;
}

/**
 * Best-effort per-IP rate limit.
 *
 * NOTE: this is in-process memory. On Vercel's serverless runtime each instance
 * has its own map and instances recycle, so this throttles a naive flood hitting
 * a warm instance but is not a hard global guarantee. It is deliberately
 * dependency-free; if form spam ever becomes a real problem, move this to Vercel
 * KV / Upstash for a shared counter.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

export function rateLimit(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return false;
  }

  recent.push(now);
  hits.set(ip, recent);

  // Opportunistic cleanup so the map can't grow without bound.
  if (hits.size > 500) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }

  return true;
}

/** Pull the client IP from Vercel's proxy headers. */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
