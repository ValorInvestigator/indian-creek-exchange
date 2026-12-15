import Link from "next/link";

const QUICK_DESTINATIONS = [
  {
    title: "Browse Cedar Catalog",
    description:
      "Western Red Cedar, Incense Cedar, Alaskan Yellow Cedar, decking, fencing, siding & timbers.",
    href: "/products",
    cta: "View Products",
  },
  {
    title: "Project Estimators",
    description:
      "Calculate fence pickets, deck boards, bevel siding coverage, or total board feet.",
    href: "/estimators",
    cta: "Open Estimators",
  },
  {
    title: "Bulk & Specialty Orders",
    description:
      "Build contractor lumber takeoffs, request custom milling, or price full-unit regional deliveries.",
    href: "/specialty-orders",
    cta: "Contractor Desk",
  },
  {
    title: "Request a Material Quote",
    description:
      "Send your cut list or project dimensions directly to our Elgin lumber yard team.",
    href: "/quote",
    cta: "Request a Quote",
  },
] as const;

export default function NotFound() {
  return (
    <div className="bg-offwhite min-h-[70vh] flex flex-col justify-center">
      <section className="bg-forest-900 text-white py-14 sm:py-20 px-4 border-b-4 border-amber-500">
        <div className="max-w-4xl mx-auto text-center">
          <p className="font-[family-name:var(--font-heading)] text-sm font-bold tracking-widest uppercase text-amber-400 mb-2">
            Error 404 &mdash; Page Not Found
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl font-bold uppercase tracking-wide text-white">
            Looks Like That Board Wasn&apos;t in This Stack
          </h1>
          <p className="mt-4 text-forest-100 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            The page you requested may have moved or the URL may have a typo.
            Use the quick links below to jump straight to our catalog, tools, or
            call our Elgin yard directly.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/quote"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-6 py-3 rounded-lg font-[family-name:var(--font-heading)] text-sm sm:text-base font-bold tracking-wider uppercase transition-colors"
            >
              Request a Quote
            </Link>
            <a
              href="tel:+15418051190"
              className="border border-forest-400 bg-forest-800 hover:bg-forest-700 text-white px-6 py-3 rounded-lg font-[family-name:var(--font-heading)] text-sm sm:text-base font-bold tracking-wider uppercase transition-colors"
            >
              Call (541) 805-1190
            </a>
            <Link
              href="/"
              className="text-forest-100 hover:text-amber-300 px-4 py-3 text-sm font-semibold underline underline-offset-4 transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto w-full px-4 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {QUICK_DESTINATIONS.map((dest) => (
            <Link
              key={dest.href}
              href={dest.href}
              className="group bg-white rounded-xl border border-wood-200 hover:border-forest-600 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold uppercase tracking-wide text-forest-900 group-hover:text-amber-700 transition-colors">
                  {dest.title}
                </h2>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                  {dest.description}
                </p>
              </div>
              <span className="font-[family-name:var(--font-heading)] text-xs font-bold uppercase tracking-wider text-forest-800 group-hover:text-amber-700">
                {dest.cta} &rarr;
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 rounded-xl bg-wood-50 border border-wood-200 p-6 text-center text-sm text-gray-700">
          <p className="font-semibold text-forest-900">
            Indian Creek Exchange &mdash; 810 Inkwood St, Elgin, OR 97827
          </p>
          <p className="mt-1">
            Mon&ndash;Fri: 8:00 AM &ndash; 5:00 PM &middot; Sat: 9:00 AM &ndash;
            2:00 PM &middot; Sun: Closed &middot;{" "}
            <a
              href="tel:+15418051190"
              className="font-bold text-forest-800 hover:text-amber-700 underline underline-offset-2"
            >
              (541) 805-1190
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
