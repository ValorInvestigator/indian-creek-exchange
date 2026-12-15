import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { locations } from "@/lib/locations";
import GoogleReviewsStrip from "@/components/reviews/GoogleReviewsStrip";

const SITE_URL = "https://www.indian-creek-exchange.com";

export const metadata: Metadata = {
  title: "About Us — Our Story & Mill-Direct Supply Chain",
  description:
    "Discover how Indian Creek Exchange and Kennon Lumber bring mill-direct Western Red Cedar fencing, decking, siding, and heavy timbers to Elgin, Eastern Oregon, and SE Washington.",
  alternates: { canonical: "/about" },
  openGraph: {
    title:
      "About Us — Our Story & Mill-Direct Supply Chain | Indian Creek Exchange",
    description:
      "How Indian Creek Exchange partners with Kennon Lumber in Elgin, OR to deliver mill-direct Western Red Cedar without distributor markups.",
    url: "/about",
    type: "website",
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Indian Creek Exchange mill-direct cedar lumber yard in Elgin, Oregon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "About Us — Our Story & Mill-Direct Supply Chain | Indian Creek Exchange",
    description:
      "Mill-direct Western Red Cedar fencing, decking, siding, and timbers from Elgin, Oregon — no middlemen.",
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
      name: "About Us",
      item: `${SITE_URL}/about`,
    },
  ],
};

export default function AboutPage() {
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
            Our Story
          </h1>
          <p className="mt-4 text-forest-100 text-lg max-w-2xl leading-relaxed">
            How a mill-direct supply chain brings real Western Red Cedar to
            Eastern Oregon and Southeastern Washington at prices that make
            sense.
          </p>
        </div>
      </section>

      {/* The Story */}
      <section
        id="our-story"
        className="scroll-mt-32 py-16 bg-white border-b border-gray-200"
      >
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-6">
            The Supply Chain That Changed Everything
          </h2>

          <div className="space-y-5 text-gray-700 text-lg leading-relaxed">
            <p>
              Indian Creek Exchange is a small-town lumber yard on Inkwood
              Street in Elgin, Oregon &mdash; right at the western gateway to
              the Wallowa Mountains. Getting quality building materials out here
              used to mean a long haul or paying retail chain prices with three
              or four middlemen baked into every board.
            </p>
            <p>
              That changed when Indian Creek Exchange partnered with Kennon
              Lumber right here in Elgin to build a direct mill supply chain.
              The cedar that arrives at our yard comes straight from the source
              &mdash; no brokers, no wholesalers, and no big-box retail markup
              stacked on top.
            </p>
            <p>
              The result is true mill-direct pricing &mdash; what you pay
              reflects real Western Red Cedar, Incense Cedar, and specialty
              lumber value, not corporate overhead. Volume contractor rates
              and custom milling orders are available for residential builds,
              cabins, and commercial projects across the region.
            </p>
          </div>

          {/* Authentic Elgin Yard Photo */}
          <figure className="mt-10">
            <div className="relative h-80 lg:h-[460px] rounded-xl overflow-hidden shadow-lg border border-gray-200">
              <Image
                src="/images/yard/ICE-10.jpg"
                alt="Freshly stacked Western Red Cedar heavy timbers, posts, and bundled lumber at Indian Creek Exchange in Elgin, Oregon"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-forest-900/80 via-forest-900/35 to-transparent p-5">
                <p className="text-white text-sm font-medium">
                  Mill-direct cedar timbers and lumber bundles stocked at 810
                  Inkwood St in Elgin, Oregon
                </p>
              </div>
            </div>
          </figure>

          {/* Authentic Elgin Grand Opening Photo */}
          <figure className="mt-8 rounded-xl overflow-hidden shadow-md border border-gray-200 bg-offwhite">
            <Image
              src="/images/gallery/fb-05.jpg"
              alt="Indian Creek Exchange Grand Opening ribbon-cutting ceremony at 810 Inkwood St, Elgin, Oregon"
              width={1600}
              height={900}
              sizes="(max-width: 1024px) 100vw, 896px"
              className="w-full h-auto block"
            />
            <figcaption className="px-5 py-3.5 text-sm font-medium text-charcoal border-t border-gray-200 bg-wood-50">
              Indian Creek Exchange Grand Opening at 810 Inkwood St, Elgin,
              Oregon
            </figcaption>
          </figure>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="scroll-mt-32 py-16 bg-offwhite">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide">
              How Our Mill-Direct Supply Works
            </h2>
            <div className="w-24 h-1 bg-amber-500 mx-auto mt-4 rounded-full" />
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl border border-gray-200 p-7 text-center shadow-sm">
              <div className="w-14 h-14 bg-forest-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-[family-name:var(--font-heading)] text-2xl font-bold">
                  1
                </span>
              </div>
              <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase mb-1">
                Direct Mill Sourcing
              </h3>
              <p className="text-sm text-amber-700 font-semibold mb-3">
                No Middlemen
              </p>
              <p className="text-gray-600 text-sm leading-relaxed">
                Western Red Cedar, Incense Cedar, and structural timbers are
                sourced directly from Pacific Northwest mills &mdash; cutting
                out brokers, distributors, and retail chain markups.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-7 text-center shadow-sm">
              <div className="w-14 h-14 bg-forest-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-[family-name:var(--font-heading)] text-2xl font-bold">
                  2
                </span>
              </div>
              <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase mb-1">
                Indian Creek Exchange
              </h3>
              <p className="text-sm text-amber-700 font-semibold mb-3">
                810 Inkwood St &middot; Elgin, OR
              </p>
              <p className="text-gray-600 text-sm leading-relaxed">
                Our full-service yard and will-call hub. Pull right up to
                inspect bundles in person, get honest grading advice, and load
                your truck or schedule regional delivery.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-7 text-center shadow-sm">
              <div className="w-14 h-14 bg-forest-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-[family-name:var(--font-heading)] text-2xl font-bold">
                  3
                </span>
              </div>
              <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase mb-1">
                Kennon Lumber
              </h3>
              <p className="text-sm text-amber-700 font-semibold mb-3">
                On-Site Partner &middot; Elgin, OR
              </p>
              <p className="text-gray-600 text-sm leading-relaxed">
                Operating on site alongside Indian Creek Exchange with decades
                of Pacific Northwest lumber and custom milling expertise for
                specialty dimensions and contractor packages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Service Area & Yard Overview */}
      <section
        id="service-area"
        className="scroll-mt-32 py-16 bg-white border-t border-gray-200"
      >
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-4">
            Regional Service Area
          </h2>
          <p className="text-gray-700 text-lg leading-relaxed mb-8">
            Located at 810 Inkwood St in Elgin, Oregon, we sit right along OR-82
            between La Grande and the Wallowa Mountains &mdash; serving
            contractors, ranchers, cabin builders, and homeowners across a
            100-mile radius of Eastern Oregon and Southeastern Washington.
          </p>

          {/* Nano Banana 3 Service Area Map */}
          <div className="mb-10">
            <Image
              src="/images/maps/service-area-map.webp"
              alt="Indian Creek Exchange service area and delivery radius map from Elgin, OR covering La Grande, Enterprise, The Wallowas, Baker City, Pendleton, Walla Walla, and Tri-Cities"
              width={1600}
              height={900}
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="w-full h-auto rounded-xl shadow-md border border-gray-200"
            />
          </div>

          {/* Clickable City Landing Page Links sourced from locations.ts */}
          <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase tracking-wide mb-4">
            Explore Local Delivery &amp; Supply Pages
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            {locations.map((loc) => (
              <Link
                key={loc.slug}
                href={`/locations/${loc.slug}`}
                className="group bg-offwhite hover:bg-forest-50 border border-gray-200 hover:border-forest-300 rounded-lg p-4 transition-colors flex items-center justify-between gap-2"
              >
                <div>
                  <span className="font-semibold text-charcoal group-hover:text-forest-800 block text-sm">
                    {loc.name}, {loc.state}
                  </span>
                  <span className="text-xs text-gray-600 block mt-0.5">
                    {loc.driveTime}
                  </span>
                </div>
                <span
                  className="text-forest-700 font-bold text-sm shrink-0 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                >
                  &rarr;
                </span>
              </Link>
            ))}
          </div>

          <p className="text-gray-700 leading-relaxed mb-10">
            We also regularly supply nearby communities including Imbler,
            Summerville, Cove, Island City, Union, Joseph, Wallowa, Lostine,
            Haines, Halfway, Hermiston, Milton-Freewater, and College Place.
            Building a cabin in the Wallowas or building a custom deck across
            the Blue Mountains? Pick up directly at our Elgin yard with forklift
            loading, or let us coordinate flatbed delivery straight to your job
            site.
          </p>

          {/* Clean Cropped Aerial Yard Overview */}
          <div className="relative h-72 sm:h-96 rounded-xl overflow-hidden shadow-md border border-gray-200">
            <Image
              src="/images/yard/aerial-yard.jpg"
              alt="Aerial overview of the Indian Creek Exchange lumber yard and warehouse on Inkwood Street in Elgin, Oregon"
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-forest-900/80 via-forest-900/35 to-transparent p-4">
              <p className="text-white text-sm font-medium">
                Easy drive-through trailer access and forklift loading at our
                Elgin yard just off OR-82
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Local Trust & Google Reviews Strip */}
      <GoogleReviewsStrip compact />

      {/* CTA */}
      <section className="py-16 bg-forest-800 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-white uppercase tracking-wide mb-4">
            Come See the Mill-Direct Difference
          </h2>
          <p className="text-forest-100 text-lg mb-8 leading-relaxed">
            Stop by 810 Inkwood St in Elgin, or call us directly at{" "}
            <a
              href="tel:+15418051190"
              className="text-amber-300 font-bold underline underline-offset-4 hover:text-amber-200"
            >
              (541) 805-1190
            </a>{" "}
            to price out your next fence, deck, siding, or timber order.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/quote"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors shadow-md"
            >
              Request a Quote
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white text-white hover:bg-white hover:text-forest-900 px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors"
            >
              Contact &amp; Directions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
