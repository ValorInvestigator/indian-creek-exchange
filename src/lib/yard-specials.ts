/**
 * Hardened ISR fetcher for headless Google Sheets CSV Yard Specials.
 * Enforces strict Google Sheets CSV URL allowlist, 64 KB response cap,
 * HTML login-wall rejection, auto-expiry, banned-term filtering, and max 3 rows.
 */

export interface YardSpecial {
  title: string;
  details: string;
  badge: string;
  expiresAt?: string;
  ctaCategory?: "lumber" | "siding" | "decking" | "fencing" | "custom" | "specialty";
}

const MAX_CSV_BYTES = 65536;
const MAX_ACTIVE_SPECIALS = 3;

const BANNED_PRODUCT_RE = /red\s*grandis|doug(?:las)?\s*fir|t-?1-?11/i;

const ALLOWED_CTA_CATEGORIES = new Set<NonNullable<YardSpecial["ctaCategory"]>>([
  "lumber",
  "siding",
  "decking",
  "fencing",
  "custom",
  "specialty",
]);

function isAllowedSheetsCsvUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return false;
    if (url.hostname.toLowerCase() !== "docs.google.com") return false;
    if (!url.pathname.startsWith("/spreadsheets/")) return false;
    const outputParam = url.searchParams.get("output")?.toLowerCase();
    return outputParam === "csv" || url.search.toLowerCase().includes("output=csv");
  } catch {
    return false;
  }
}

function cleanPlainText(raw: string | undefined, maxLen: number): string {
  if (!raw) return "";
  return raw
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\x00-\x1f\x7f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function getTodayPacificIso(): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function isExpired(expiresAt: string, todayIso: string): boolean {
  if (!expiresAt) return false;
  const isoMatch = expiresAt.match(/^(\d{4}-\d{2}-\d{2})/);
  if (!isoMatch) {
    const parsed = Date.parse(expiresAt);
    if (!Number.isFinite(parsed)) return true;
    const parsedIso = new Date(parsed).toISOString().slice(0, 10);
    return parsedIso < todayIso;
  }
  return isoMatch[1] < todayIso;
}

/**
 * RFC-4180 compliant CSV parser (zero dependencies).
 */
function parseRfc4180Csv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

async function readBoundedText(
  response: Response,
  maxBytes: number
): Promise<string | null> {
  const contentLength = response.headers.get("content-length");
  if (contentLength) {
    const declared = Number(contentLength);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return null;
    }
  }

  if (!response.body) {
    const buf = await response.arrayBuffer();
    if (buf.byteLength > maxBytes) return null;
    return new TextDecoder("utf-8").decode(buf);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8").decode(merged);
}

export async function fetchYardSpecials(): Promise<YardSpecial[]> {
  const rawUrl = process.env.SPECIALS_SHEET_CSV_URL?.trim();
  if (!rawUrl || !isAllowedSheetsCsvUrl(rawUrl)) {
    return [];
  }

  try {
    const response = await fetch(rawUrl, {
      method: "GET",
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) return [];

    const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
    if (contentType.includes("text/html")) {
      return [];
    }

    const csvText = await readBoundedText(response, MAX_CSV_BYTES);
    if (!csvText) return [];

    const trimmedStart = csvText.trimStart().toLowerCase();
    if (
      trimmedStart.startsWith("<!doctype") ||
      trimmedStart.startsWith("<html")
    ) {
      return [];
    }

    const rows = parseRfc4180Csv(csvText);
    if (rows.length < 2) return [];

    const headers = rows[0].map((h) => h.trim().toLowerCase());
    const idxTitle = headers.indexOf("title");
    const idxDetails = headers.indexOf("details");
    const idxBadge = headers.indexOf("badge");
    const idxExpires = headers.indexOf("expires_at");
    const idxCategory = headers.indexOf("cta_category");
    const idxActive = headers.indexOf("active");

    if (idxTitle < 0 || idxDetails < 0) {
      return [];
    }

    const todayIso = getTodayPacificIso();
    const specials: YardSpecial[] = [];

    for (let i = 1; i < rows.length; i++) {
      const cells = rows[i];

      if (idxActive >= 0) {
        const activeVal = (cells[idxActive] ?? "").trim().toLowerCase();
        if (
          activeVal &&
          activeVal !== "true" &&
          activeVal !== "yes" &&
          activeVal !== "1"
        ) {
          continue;
        }
      }

      const title = cleanPlainText(cells[idxTitle], 100);
      const details = cleanPlainText(cells[idxDetails], 220);
      const badge =
        cleanPlainText(idxBadge >= 0 ? cells[idxBadge] : "", 32) ||
        "Yard Special";
      const expiresAt = cleanPlainText(
        idxExpires >= 0 ? cells[idxExpires] : "",
        20
      );
      const rawCategory = cleanPlainText(
        idxCategory >= 0 ? cells[idxCategory] : "",
        30
      ).toLowerCase();

      if (!title || !details) continue;
      if (expiresAt && isExpired(expiresAt, todayIso)) continue;

      const combined = `${title} ${details} ${badge} ${rawCategory}`;
      if (BANNED_PRODUCT_RE.test(combined)) continue;

      const ctaCategory = ALLOWED_CTA_CATEGORIES.has(
        rawCategory as NonNullable<YardSpecial["ctaCategory"]>
      )
        ? (rawCategory as NonNullable<YardSpecial["ctaCategory"]>)
        : undefined;

      specials.push({
        title,
        details,
        badge,
        ...(expiresAt ? { expiresAt } : {}),
        ...(ctaCategory ? { ctaCategory } : {}),
      });

      if (specials.length >= MAX_ACTIVE_SPECIALS) break;
    }

    return specials;
  } catch {
    return [];
  }
}
