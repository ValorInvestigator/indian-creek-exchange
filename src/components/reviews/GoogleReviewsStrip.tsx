import { fetchGoogleReviews } from "@/lib/google-reviews";
import { TRACKED_PHONE_NUMBER } from "@/lib/conversions";

function StarRow({ rating }: { rating: number }) {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div
      className="inline-flex items-center gap-0.5 text-amber-500"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <svg
          key={idx}
          className={`w-4 h-4 ${
            idx < rounded ? "fill-current" : "text-gray-300 fill-current"
          }`}
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

/**
 * Async Server Component displaying live verified Google Reviews (HTML UI ONLY,
 * zero AggregateRating JSON-LD) when qualified (>= 3 reviews), or an authentic
 * Elgin Yard Direct trust bar when unconfigured or still building review volume.
 */
export default async function GoogleReviewsStrip({
  compact = false,
}: {
  compact?: boolean;
}) {
  const data = await fetchGoogleReviews();

  if (data.qualified && data.rating !== undefined && data.reviews.length > 0) {
    const visibleReviews = data.reviews.slice(0, compact ? 3 : 6);

    return (
      <section
        aria-label="Verified Google Reviews"
        className="bg-wood-50 border-y border-wood-200 py-10 sm:py-14 px-4"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-[family-name:var(--font-heading)] text-xs font-bold tracking-widest uppercase text-amber-700 mb-1">
                Verified Google Reviews
              </p>
              <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold uppercase tracking-wide text-forest-900">
                What Eastern Oregon Builders &amp; Homeowners Say
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2.5 text-sm text-charcoal">
                <StarRow rating={data.rating} />
                <span className="font-bold text-forest-900">
                  {data.rating.toFixed(1)}
                </span>
                <span className="text-gray-600">
                  ({data.userRatingCount} Google{" "}
                  {data.userRatingCount === 1 ? "review" : "reviews"})
                </span>
                <span className="text-xs text-gray-500">
                  &middot; Powered by Google Maps
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={data.googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-forest-700 text-forest-900 hover:bg-forest-800 hover:text-white px-4 py-2 rounded-lg font-[family-name:var(--font-heading)] text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors"
              >
                View on Google Maps
              </a>
              <a
                href={data.writeReviewUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-forest-900 px-4 py-2 rounded-lg font-[family-name:var(--font-heading)] text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors"
              >
                Review Us on Google
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {visibleReviews.map((review, index) => (
              <article
                key={`${review.authorName}-${index}`}
                className="bg-white rounded-xl border border-wood-200 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-9 h-9 rounded-full bg-forest-800 text-amber-300 font-[family-name:var(--font-heading)] font-bold text-sm flex items-center justify-center shrink-0"
                      >
                        {review.initials}
                      </span>
                      <div className="min-w-0">
                        {review.authorUri ? (
                          <a
                            href={review.authorUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-sm text-forest-900 hover:text-amber-700 truncate block"
                          >
                            {review.authorName}
                          </a>
                        ) : (
                          <p className="font-semibold text-sm text-forest-900 truncate">
                            {review.authorName}
                          </p>
                        )}
                        {review.relativePublishTimeDescription && (
                          <p className="text-xs text-gray-500">
                            {review.relativePublishTimeDescription}
                          </p>
                        )}
                      </div>
                    </div>
                    <StarRow rating={review.rating} />
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                    {review.text}
                  </p>
                </div>
                <p className="text-[11px] text-gray-500 border-t border-gray-100 pt-2.5">
                  Verified Google Review
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Authentic Elgin Yard Direct trust bar when unconfigured or < 3 Google reviews
  return (
    <section
      aria-label="Elgin Lumber Yard Direct Trust"
      className="bg-wood-50 border-y border-wood-200 py-8 sm:py-10 px-4"
    >
      <div className="max-w-7xl mx-auto">
        <div className="rounded-xl bg-white border border-wood-200 shadow-sm p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <p className="font-[family-name:var(--font-heading)] text-xs font-bold tracking-widest uppercase text-amber-700">
              Elgin Yard Direct &mdash; Inspect Every Bundle in Person
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold uppercase tracking-wide text-forest-900">
              Real Cedar Lumber Yard at 810 Inkwood St, Elgin, OR
            </h2>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-gray-700 pt-0.5">
              <span className="inline-flex items-center gap-1.5 font-medium text-forest-900">
                <span
                  className="w-2 h-2 rounded-full bg-amber-500"
                  aria-hidden="true"
                />
                810 Inkwood St, Elgin, OR 97827
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-forest-900">
                <span
                  className="w-2 h-2 rounded-full bg-amber-500"
                  aria-hidden="true"
                />
                Real Cedar Lumber Yard &amp; Forklift Loading
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-forest-900">
                <span
                  className="w-2 h-2 rounded-full bg-amber-500"
                  aria-hidden="true"
                />
                Factory-Direct &amp; Contractor Volume Orders
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={data.writeReviewUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 px-5 py-2.5 rounded-lg font-[family-name:var(--font-heading)] text-sm font-bold tracking-wider uppercase transition-colors"
            >
              Review Us on Google
            </a>
            <a
              href="tel:+15418051190"
              className="inline-flex items-center justify-center border border-forest-700 text-forest-900 hover:bg-forest-800 hover:text-white px-4 py-2.5 rounded-lg font-[family-name:var(--font-heading)] text-sm font-bold tracking-wider uppercase transition-colors"
            >
              {TRACKED_PHONE_NUMBER}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
