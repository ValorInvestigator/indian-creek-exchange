import Link from "next/link";
import { fetchYardSpecials } from "@/lib/yard-specials";

/**
 * Async Server Component rendering up to 3 active yard specials fetched via ISR
 * from a published Google Sheet CSV. Returns null when unset or empty (zero CLS).
 */
export default async function YardSpecialsBanner() {
  const specials = await fetchYardSpecials();
  if (specials.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Current Elgin Yard Specials"
      className="bg-forest-900 border-b border-forest-700 text-white py-5 px-4"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-2 mb-3">
          <span
            className="inline-block w-2 h-2 rounded-full bg-amber-400"
            aria-hidden="true"
          />
          <p className="font-[family-name:var(--font-heading)] text-xs font-bold tracking-widest uppercase text-amber-400">
            Current Elgin Yard Specials
          </p>
        </div>

        <div
          className={`grid grid-cols-1 gap-3 ${
            specials.length === 2
              ? "md:grid-cols-2"
              : specials.length >= 3
                ? "md:grid-cols-3"
                : ""
          }`}
        >
          {specials.map((special, index) => {
            const href = special.ctaCategory
              ? `/products#${special.ctaCategory}`
              : "/quote";
            return (
              <Link
                key={`${special.title}-${index}`}
                href={href}
                className="group rounded-lg border border-forest-700 bg-forest-800/80 hover:border-amber-400/70 hover:bg-forest-800 p-4 transition-colors flex flex-col justify-between gap-2"
              >
                <div>
                  <span className="inline-block rounded bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                    {special.badge}
                  </span>
                  <h3 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold tracking-wide uppercase text-white group-hover:text-amber-300 transition-colors">
                    {special.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-forest-100 leading-relaxed">
                    {special.details}
                  </p>
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 group-hover:text-amber-300">
                  {special.ctaCategory ? "View Category →" : "Request Quote →"}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
