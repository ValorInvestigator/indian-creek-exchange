/**
 * Server-only Google Places API (New) v1 fetcher for verified Google Reviews.
 * Strict safeguards:
 *  - Never uses text search; requires explicit GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID.
 *  - Verifies formattedAddress contains "inkwood" or "97827" so Elgin's unrelated
 *    Indian Creek Trading Co can never be matched.
 *  - Requires userRatingCount >= 3 and valid numeric rating before qualifying.
 *  - Returns reviews verbatim (no editing, no star filtering, no fabricated reviews).
 */

export interface GoogleReviewItem {
  authorName: string;
  authorUri?: string;
  initials: string;
  rating: number;
  relativePublishTimeDescription: string;
  text: string;
}

export interface GoogleReviewsResult {
  configured: boolean;
  qualified: boolean;
  placeName: string;
  formattedAddress?: string;
  rating?: number;
  userRatingCount: number;
  googleMapsUri: string;
  writeReviewUri: string;
  reviews: GoogleReviewItem[];
}

const DEFAULT_MAPS_SEARCH_URI =
  "https://www.google.com/maps/search/?api=1&query=Indian+Creek+Exchange+810+Inkwood+St+Elgin+OR+97827";

const VALID_PLACE_ID_RE = /^[A-Za-z0-9_-]{10,200}$/;

function buildInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "G";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[words.length - 1][0] ?? ""}`.toUpperCase();
}

function sanitizeHttpsUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:") return parsed.toString();
  } catch {
    // Ignore malformed URLs
  }
  return undefined;
}

interface PlacesApiReviewPayload {
  rating?: unknown;
  relativePublishTimeDescription?: unknown;
  text?: { text?: unknown };
  originalText?: { text?: unknown };
  authorAttribution?: {
    displayName?: unknown;
    uri?: unknown;
  };
}

interface PlacesApiResponse {
  displayName?: { text?: unknown };
  formattedAddress?: unknown;
  rating?: unknown;
  userRatingCount?: unknown;
  googleMapsUri?: unknown;
  reviews?: unknown;
}

export async function fetchGoogleReviews(): Promise<GoogleReviewsResult> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();
  const hasValidPlaceId = Boolean(placeId && VALID_PLACE_ID_RE.test(placeId));

  const writeReviewUri = hasValidPlaceId
    ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId!)}`
    : DEFAULT_MAPS_SEARCH_URI;

  const fallback: GoogleReviewsResult = {
    configured: false,
    qualified: false,
    placeName: "Indian Creek Exchange",
    userRatingCount: 0,
    googleMapsUri: DEFAULT_MAPS_SEARCH_URI,
    writeReviewUri,
    reviews: [],
  };

  if (!apiKey || !hasValidPlaceId || !placeId) {
    return fallback;
  }

  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
      {
        method: "GET",
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "displayName,formattedAddress,rating,userRatingCount,reviews,googleMapsUri",
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4000),
      }
    );

    if (!response.ok) {
      return { ...fallback, configured: true };
    }

    const data = (await response.json()) as PlacesApiResponse;
    const formattedAddress =
      typeof data.formattedAddress === "string"
        ? data.formattedAddress.trim()
        : "";
    const addressLower = formattedAddress.toLowerCase();

    // Disambiguation guard: guarantee this Place ID belongs to 810 Inkwood St / 97827
    if (
      !addressLower.includes("inkwood") &&
      !addressLower.includes("97827")
    ) {
      console.warn(
        "[google-reviews] Place ID address did not match 810 Inkwood St / 97827; suppressing reviews"
      );
      return { ...fallback, configured: true };
    }

    const rating =
      typeof data.rating === "number" &&
      Number.isFinite(data.rating) &&
      data.rating >= 1 &&
      data.rating <= 5
        ? data.rating
        : undefined;

    const userRatingCount =
      typeof data.userRatingCount === "number" &&
      Number.isFinite(data.userRatingCount) &&
      data.userRatingCount >= 0
        ? Math.floor(data.userRatingCount)
        : 0;

    const googleMapsUri =
      sanitizeHttpsUrl(data.googleMapsUri) ?? DEFAULT_MAPS_SEARCH_URI;

    const placeName =
      typeof data.displayName?.text === "string" &&
      data.displayName.text.trim()
        ? data.displayName.text.trim()
        : "Indian Creek Exchange";

    const rawReviews = Array.isArray(data.reviews)
      ? (data.reviews as PlacesApiReviewPayload[])
      : [];

    const reviews: GoogleReviewItem[] = [];
    for (const item of rawReviews) {
      const reviewText =
        typeof item.text?.text === "string" && item.text.text.trim()
          ? item.text.text.trim()
          : typeof item.originalText?.text === "string" &&
              item.originalText.text.trim()
            ? item.originalText.text.trim()
            : "";

      const reviewRating =
        typeof item.rating === "number" &&
        Number.isFinite(item.rating) &&
        item.rating >= 1 &&
        item.rating <= 5
          ? Math.round(item.rating)
          : 0;

      if (!reviewText || reviewRating === 0) continue;

      const authorName =
        typeof item.authorAttribution?.displayName === "string" &&
        item.authorAttribution.displayName.trim()
          ? item.authorAttribution.displayName.trim()
          : "Google Reviewer";

      const relativeTime =
        typeof item.relativePublishTimeDescription === "string"
          ? item.relativePublishTimeDescription.trim()
          : "";

      reviews.push({
        authorName,
        authorUri: sanitizeHttpsUrl(item.authorAttribution?.uri),
        initials: buildInitials(authorName),
        rating: reviewRating,
        relativePublishTimeDescription: relativeTime,
        text: reviewText,
      });
    }

    const qualified = Boolean(
      rating !== undefined && userRatingCount >= 3 && reviews.length > 0
    );

    return {
      configured: true,
      qualified,
      placeName,
      formattedAddress,
      rating,
      userRatingCount,
      googleMapsUri,
      writeReviewUri,
      reviews,
    };
  } catch {
    return { ...fallback, configured: true };
  }
}
