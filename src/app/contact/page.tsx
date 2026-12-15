import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { locations } from "@/lib/locations";
import DeliveryPlannerCard from "@/components/ui/DeliveryPlannerCard";

const SITE_URL = "https://www.indian-creek-exchange.com";

export const metadata: Metadata = {
  title: "Contact & Directions — Elgin, OR Lumber Yard",
  description:
    "Visit Indian Creek Exchange at 810 Inkwood St, Elgin, OR 97827 or call (541) 805-1190. Open Mon–Fri 8:00 AM–5:00 PM, Sat 9:00 AM–2:00 PM. Mill-direct cedar pickup and regional delivery.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact & Directions — Elgin, OR Lumber Yard | Indian Creek Exchange",
    description:
      "Get directions, yard hours, phone number, and regional delivery drive times for Indian Creek Exchange at 810 Inkwood St, Elgin, OR 97827.",
    url: "/contact",
    type: "website",
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Indian Creek Exchange lumber yard at 810 Inkwood St, Elgin, Oregon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact & Directions | Indian Creek Exchange",
    description:
      "810 Inkwood St, Elgin, OR 97827 · (541) 805-1190 · Mon–Fri 8–5, Sat 9–2. Mill-direct cedar lumber & delivery.",
    images: ["/images/og/og-default.jpg"],
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE_URL,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Contact & Directions",
      item: `${SITE_URL}/contact`,
    },
  ],
};

const driveTimeHighlights = [
  { label: "La Grande, OR", time: "20 min", slug: "la-grande" },
  { label: "Enterprise / Wallowas", time: "45 min", slug: "enterprise" },
  { label: "Baker City, OR", time: "60 min", slug: "baker-city" },
  { label: "Pendleton, OR", time: "75 min", slug: "pendleton" },
  { label: "Walla Walla, WA", time: "75 min", slug: "walla-walla" },
  { label: "Tri-Cities, WA", time: "1 hr 45 min", slug: "tri-cities" },
];

export default function ContactPage() {
  return (
    <div className="bg-offwhite min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Hero */}
      <section className="bg-forest-800 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl font-bold text-white uppercase tracking-wide">
            Contact &amp; Directions
          </h1>
          <p className="mt-4 text-forest-100 text-lg max-w-2xl leading-relaxed">
            Stop by our Elgin lumber yard, call for current inventory and
            mill-direct pricing, or send a quote request online.
          </p>
        </div>
      </section>

      {/* Contact Info & Verified Google Maps Embed */}
      <section
        id="directions"
        className="scroll-mt-32 py-16 bg-white border-b border-gray-200"
      >
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-12 items-start">
          {/* Yard Information */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-forest-700 mb-2">
              Elgin Mill-Direct Yard
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-charcoal uppercase tracking-wide mb-6">
              Indian Creek Exchange
            </h2>

            <div className="space-y-6 bg-offwhite rounded-xl border border-gray-200 p-6 sm:p-8">
              <div>
                <h3 className="font-semibold text-charcoal uppercase tracking-wide text-sm mb-1">
                  Yard Address
                </h3>
                <p className="text-gray-700 text-base">
                  810 Inkwood St
                  <br />
                  Elgin, OR 97827
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-charcoal uppercase tracking-wide text-sm mb-1">
                  Phone
                </h3>
                <a
                  href="tel:+15418051190"
                  aria-label="Call Indian Creek Exchange at (541) 805-1190"
                  className="text-forest-700 font-bold text-xl hover:text-amber-700 transition-colors inline-block"
                >
                  (541) 805-1190
                </a>
                <p className="text-xs text-gray-500 mt-1">
                  Call ahead for bundle availability, custom milling lead times,
                  or flatbed delivery scheduling.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-charcoal uppercase tracking-wide text-sm mb-1">
                  Yard Hours
                </h3>
                <dl className="text-gray-700 text-sm sm:text-base space-y-1">
                  <div className="flex justify-between max-w-xs">
                    <dt className="font-medium">Monday &ndash; Friday</dt>
                    <dd>8:00 AM &ndash; 5:00 PM</dd>
                  </div>
                  <div className="flex justify-between max-w-xs">
                    <dt className="font-medium">Saturday</dt>
                    <dd>9:00 AM &ndash; 2:00 PM</dd>
                  </div>
                  <div className="flex justify-between max-w-xs">
                    <dt className="font-medium">Sunday</dt>
                    <dd>Closed</dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="font-semibold text-charcoal uppercase tracking-wide text-sm mb-1">
                  On-Site Partner
                </h3>
                <p className="text-gray-700 text-sm sm:text-base">
                  Kennon Lumber &mdash; operating on site for mill-direct cedar
                  supply and specialty orders.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link
                href="/quote"
                className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors shadow-sm"
              >
                Request a Quote
              </Link>
              <Link
                href="/specialty-orders"
                className="inline-flex items-center justify-center border-2 border-forest-800 text-forest-800 hover:bg-forest-800 hover:text-white px-7 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors"
              >
                Specialty &amp; Custom Orders
              </Link>
            </div>
          </div>

          {/* Verified Google Maps Embed + Direct External Link */}
          <div className="flex flex-col">
            <div className="rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-white">
              <iframe
                title="Indian Creek Exchange — 810 Inkwood St, Elgin, OR 97827"
                src="https://www.google.com/maps?q=810+Inkwood+St,+Elgin,+OR+97827&output=embed"
                width="100%"
                height="440"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-offwhite rounded-lg border border-gray-200 p-4">
              <p className="text-sm text-gray-700">
                <strong className="text-charcoal">Easy Trailer Access:</strong>{" "}
                Just off OR-82 on Inkwood St with full forklift loading.
              </p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=810+Inkwood+St,+Elgin,+OR+97827"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 shrink-0 bg-forest-800 hover:bg-forest-700 text-white px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Open in Google Maps / Get Directions
                <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Delivery Distance & Highway Route Planner */}
      <section
        id="delivery-planner"
        className="scroll-mt-32 py-12 bg-offwhite border-b border-gray-200"
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-3xl mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-forest-700 mb-2">
              Distance &amp; Highway Lookup
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
              Check Mileage, Drive Time &amp; Delivery Notes from Elgin
            </h2>
            <p className="mt-2 text-gray-600 text-sm sm:text-base leading-relaxed">
              Enter your town or ZIP code across Eastern Oregon and SE
              Washington to check highway distance, flatbed delivery guidance,
              and seasonal pass notes from our yard at 810 Inkwood St.
            </p>
          </div>
          <DeliveryPlannerCard compact />
        </div>
      </section>

      {/* Service & Delivery Radius Card */}
      <section id="service-area" className="scroll-mt-32 py-16 bg-offwhite">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 sm:p-10 border-b border-gray-200">
              <div className="max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-wider text-forest-700 mb-2">
                  Pickup &amp; Flatbed Delivery
                </p>
                <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide">
                  Service &amp; Delivery Radius
                </h2>
                <p className="mt-3 text-gray-600 text-base leading-relaxed">
                  Contractors and homeowners haul mill-direct cedar from our
                  Elgin yard across Eastern Oregon and Southeastern Washington,
                  or schedule flatbed delivery right to the job site.
                </p>
              </div>

              {/* Key Drive Times Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
                {driveTimeHighlights.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/locations/${item.slug}`}
                    className="group bg-offwhite hover:bg-forest-50 border border-gray-200 hover:border-forest-300 rounded-lg p-3.5 transition-colors"
                  >
                    <p className="font-semibold text-charcoal text-sm group-hover:text-forest-800">
                      {item.label}
                    </p>
                    <p className="text-forest-700 font-bold text-xs uppercase tracking-wider mt-1">
                      {item.time}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="p-4 sm:p-8 bg-wood-50/40">
              <Image
                src="/images/maps/service-area-map.webp"
                alt="Indian Creek Exchange service and delivery radius map showing drive times from Elgin, OR to La Grande (20 min), Enterprise/Wallowas (45 min), Baker City (60 min), Pendleton (75 min), Walla Walla (75 min), and Tri-Cities (1 hr 45 min)"
                width={1600}
                height={900}
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="w-full h-auto rounded-xl shadow-sm border border-gray-200"
              />

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {locations.map((loc) => (
                    <Link
                      key={loc.slug}
                      href={`/locations/${loc.slug}`}
                      className="text-xs font-semibold text-forest-800 bg-white hover:bg-forest-800 hover:text-white border border-gray-200 px-3 py-1.5 rounded-full transition-colors"
                    >
                      {loc.name}, {loc.state}
                    </Link>
                  ))}
                </div>
                <Link
                  href="/quote"
                  className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-6 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Request a Delivery Quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
