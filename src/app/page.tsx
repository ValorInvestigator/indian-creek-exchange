import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatedStat,
  HeroKineticWord,
} from "@/components/home/HomeClientParts";
import YardSpecialsBanner from "@/components/specials/YardSpecialsBanner";
import GoogleReviewsStrip from "@/components/reviews/GoogleReviewsStrip";

const SITE_URL = "https://www.indian-creek-exchange.com";

export const metadata: Metadata = {
  title: {
    absolute: "Indian Creek Exchange | Mill-Direct Cedar Lumber, Elgin OR",
  },
  description:
    "Mill-direct Western Red & Incense Cedar in Elgin, OR. Fencing, decking, bevel lap siding & timbers serving La Grande, Wallowas, Baker City & Tri-Cities.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Indian Creek Exchange",
    title: "Indian Creek Exchange | Mill-Direct Cedar Lumber, Elgin OR",
    description:
      "Mill-direct Western Red & Incense Cedar in Elgin, OR. Fencing, decking, bevel lap siding & timbers serving Eastern Oregon & SE Washington.",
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
    title: "Indian Creek Exchange | Mill-Direct Cedar Lumber, Elgin OR",
    description:
      "Mill-direct cedar lumber, bevel lap siding, decking, fencing & heavy timbers in Elgin, OR.",
    images: ["/images/og/og-default.jpg"],
  },
};

const productCategories: ReadonlyArray<{
  name: string;
  description: string;
  image: string;
  alt: string;
  href: string;
  imageClass?: string;
}> = [
  {
    name: "Cedar Lumber & Timbers",
    description:
      "1x2 trim through 8x8 & 6x12 heavy timbers — Western Red & Incense Cedar stocked mill-direct.",
    image: "/images/yard/ICE-10.jpg",
    alt: "Heavy rough-sawn Western Red and Incense Cedar timbers and pecky beams stacked at our Elgin yard",
    href: "/products#lumber",
  },
  {
    name: "Cedar Fencing",
    description:
      "Dog-ear and straight-top pickets, 4x4 posts, rails, privacy trellises, and staves for ranch and privacy fencing.",
    image: "/images/gallery/fb-11.jpg",
    alt: "Installed dog-ear Incense Cedar privacy fence and handcrafted cedar chairs at Indian Creek Exchange in Elgin, Oregon",
    href: "/products#fencing",
  },
  {
    name: "Cedar & Redwood Decking",
    description:
      "5/4x6 and 2x6 Incense Cedar, Architectural Knotty Cedar, and California Redwood decking.",
    image: "/images/products/cedar-decking.jpg",
    alt: "Finished natural wood deck installation showcasing surfaced cedar and redwood decking aesthetics",
    href: "/products#decking",
  },
  {
    name: "Siding & Cladding",
    description:
      "Bevel lap siding, Alaskan Yellow Cedar, board-and-batten, shiplap, log cabin siding, WP4, WP11, and T&G paneling.",
    image: "/images/products/bevel-siding.jpg",
    alt: "Horizontal cedar bevel lap siding installed on a Pacific Northwest home exterior",
    href: "/products#siding",
  },
  {
    name: "Custom Milling & Cedar Builds",
    description:
      "Custom resawing, raised garden beds, chicken coop packages, Eco Wood Treatment, and flatbed delivery.",
    image: "/images/gallery/fb-01.jpg",
    alt: "Handcrafted cedar raised planter box with integrated vertical lattice trellis at Indian Creek Exchange in Elgin, Oregon",
    href: "/products#custom",
  },
  {
    name: "Pine Pattern & Specialty",
    description:
      "Blue stain pine flooring and paneling, Poplar WP4, aged circle-sawn pine, WP11, and ceiling profiles.",
    image: "/images/products/bluestain-pine-2.jpg",
    alt: "Blue stain beetle-kill pine wide-plank flooring and interior door trim with natural mineral streaking",
    href: "/products#specialty",
    imageClass: "object-[50%_82%]",
  },
];

const trustSignals = [
  { label: "Mill-Direct Pricing", detail: "Direct from our mill partner" },
  { label: "Elgin, Oregon", detail: "Serving the Wallowas & beyond" },
  { label: "60+ Products", detail: "Cedar, redwood & pine in stock" },
  { label: "No Middlemen", detail: "You save on every board" },
] as const;

const deliveryLocations = [
  { name: "Elgin, OR", href: "/locations/elgin" },
  { name: "La Grande, OR", href: "/locations/la-grande" },
  { name: "Enterprise, OR", href: "/locations/enterprise" },
  { name: "Wallowas / Joseph", href: "/locations/wallowas" },
  { name: "Baker City, OR", href: "/locations/baker-city" },
  { name: "Pendleton, OR", href: "/locations/pendleton" },
  { name: "Walla Walla, WA", href: "/locations/walla-walla" },
  { name: "Tri-Cities, WA", href: "/locations/tri-cities" },
] as const;

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[600px] lg:min-h-[660px] flex items-center overflow-hidden bg-forest-900">
        <Image
          src="/images/yard/ICE.jpg"
          alt="Strapped bundle of heavy rough-sawn pecky Incense Cedar beams stacked at Indian Creek Exchange in Elgin, Oregon"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-900/95 via-forest-900/75 to-forest-900/35" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-16 sm:py-20 w-full">
          <div className="max-w-2xl">
            <p className="inline-block text-amber-300 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] mb-3">
              Elgin, Oregon &bull; Direct Mill Supply Yard
            </p>
            <h1 className="font-[family-name:var(--font-heading)] text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.08] tracking-wide uppercase">
              Premium Cedar
              <HeroKineticWord />
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-white/95 leading-relaxed max-w-xl">
              Eastern Oregon&apos;s source for quality cedar. Fencing, decking,
              bevel lap siding, and heavy timbers &mdash; mill-direct to your
              job site with no middlemen and no retail markups.
            </p>
            <p className="mt-3 text-base text-amber-300 font-semibold max-w-xl">
              Subdivision builders &amp; large contractors: there is no order
              too large &mdash; all cedar available at volume.
            </p>
            <div className="mt-6">
              <a
                href="tel:+15418051190"
                className="inline-flex items-center gap-2.5 text-white text-xl sm:text-2xl font-bold font-[family-name:var(--font-heading)] tracking-wide hover:text-amber-300 transition-colors"
              >
                <svg
                  className="w-6 h-6 text-amber-400 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                  />
                </svg>
                (541) 805-1190
              </a>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-4">
              <Link
                href="/quote"
                className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-4 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase text-center transition-all shadow-md hover:shadow-[0_0_20px_rgba(251,191,36,0.35)] block w-full sm:w-auto"
              >
                Request a Quote
              </Link>
              <Link
                href="/specialty-orders"
                className="border-2 border-amber-400 text-amber-300 hover:bg-amber-400 hover:text-forest-900 px-8 py-4 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase text-center transition-colors block w-full sm:w-auto"
              >
                Bulk &amp; Specialty Orders
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Active Yard Specials (renders null when no special is configured) */}
      <YardSpecialsBanner />

      {/* Trust bar */}
      <section className="bg-forest-800 py-6 relative z-20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {trustSignals.map((signal) => (
            <div key={signal.label} className="text-center group">
              <p className="text-amber-400 font-[family-name:var(--font-heading)] font-bold text-lg tracking-wide uppercase transition-transform group-hover:-translate-y-0.5">
                {signal.label}
              </p>
              <p className="text-forest-100 text-sm mt-1">{signal.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Value Props */}
      <section className="bg-white py-14 sm:py-16 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-gray-200">
            <div className="pt-6 md:pt-0">
              <div className="text-4xl lg:text-5xl font-bold font-[family-name:var(--font-heading)] text-forest-800 mb-2 uppercase tracking-wide">
                Mill-Direct
              </div>
              <p className="text-gray-600 uppercase tracking-widest text-sm font-semibold">
                No Middlemen. No Markups.
              </p>
            </div>
            <div className="pt-6 md:pt-0">
              <AnimatedStat target={60} suffix="+" />
              <p className="text-gray-600 uppercase tracking-widest text-sm font-semibold">
                Cedar Products In-Stock
              </p>
            </div>
            <div className="pt-6 md:pt-0">
              <div className="text-4xl lg:text-5xl font-bold font-[family-name:var(--font-heading)] text-forest-800 mb-2 uppercase tracking-wide">
                Bulk Pricing
              </div>
              <p className="text-gray-600 uppercase tracking-widest text-sm font-semibold">
                Special Rates for Contractors
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Two audiences / Real Builds */}
      <section className="py-16 bg-offwhite">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal text-center uppercase tracking-wide mb-12">
            What Are You Building?
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Ranchers / Local */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden group hover:shadow-xl transition-shadow flex flex-col h-full border border-gray-100">
              <div className="relative h-64 shrink-0 overflow-hidden">
                <Image
                  src="/images/products/chicken-coop.jpg"
                  alt="Cedar chicken coop built with mill-direct Indian Creek Exchange lumber in Elgin, Oregon"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-forest-900/20 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5">
                  <h3 className="text-white font-[family-name:var(--font-heading)] text-2xl font-bold uppercase">
                    Ranch &amp; Home Projects
                  </h3>
                </div>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <p className="text-charcoal leading-relaxed mb-4 flex-grow">
                  Fencing, chicken coops, raised garden beds, benches, and decks
                  &mdash; whatever you&apos;re building on your property.
                  Mill-direct pricing means you get quality cedar without the
                  retail chain markup.
                </p>
                <p className="text-forest-700 font-semibold text-sm mb-5">
                  Special pricing on bulk orders for contractors and large
                  projects.
                </p>
                <div>
                  <Link
                    href="/quote?project=Cedar%20Fencing"
                    className="inline-block bg-forest-700 hover:bg-forest-800 text-white px-6 py-2.5 rounded font-bold text-sm uppercase tracking-wider transition-colors"
                  >
                    Get Your Quote
                  </Link>
                </div>
              </div>
            </div>

            {/* Cabin owners */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden group hover:shadow-xl transition-shadow flex flex-col h-full border border-gray-100">
              <div className="relative h-64 shrink-0 overflow-hidden">
                <Image
                  src="/images/products/cabin-exterior.jpg"
                  alt="Mountain cabin exterior clad in curved horizontal log cabin siding with heavy timber porch"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-forest-900/20 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5">
                  <h3 className="text-white font-[family-name:var(--font-heading)] text-2xl font-bold uppercase">
                    Cabin Builds &amp; Repairs
                  </h3>
                </div>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <p className="text-charcoal leading-relaxed mb-4 flex-grow">
                  Building or repairing a cabin in the Wallowas? We carry heavy
                  cedar beams, bevel lap siding, blue stain pine paneling,
                  timbers, and decking &mdash; everything you need in one stop.
                </p>
                <p className="text-forest-700 font-semibold text-sm mb-5">
                  The closest mill-direct cedar supplier to the Wallowa
                  Mountains is right here in Elgin.
                </p>
                <div>
                  <Link
                    href="/quote?project=Cabin%20Package"
                    className="inline-block bg-forest-700 hover:bg-forest-800 text-white px-6 py-2.5 rounded font-bold text-sm uppercase tracking-wider transition-colors"
                  >
                    Plan Your Build
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal text-center uppercase tracking-wide mb-4">
            Our Products
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Quality Western Red Cedar, Incense Cedar, Alaskan Yellow Cedar,
            Redwood, Poplar, and specialty pine stocked mill-direct at our yard
            in Elgin, Oregon.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {productCategories.map((cat) => (
              <Link
                key={cat.name}
                href={cat.href}
                className="group bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col h-full border border-gray-100"
              >
                <div className="relative h-52 shrink-0 overflow-hidden bg-forest-900">
                  <Image
                    src={cat.image}
                    alt={cat.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className={`object-cover group-hover:scale-105 transition-transform duration-700 ease-out ${
                      cat.imageClass ?? ""
                    }`}
                  />
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase tracking-wide group-hover:text-forest-700 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1.5 flex-grow leading-relaxed">
                    {cat.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-forest-700 font-bold text-xs uppercase tracking-wider group-hover:text-amber-700 transition-colors">
                    Browse Inventory
                    <span aria-hidden="true">&rarr;</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/products"
              className="inline-block bg-forest-700 hover:bg-forest-800 text-white px-8 py-3.5 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors"
            >
              View Full Product Catalog &amp; Previews
            </Link>
          </div>
        </div>
      </section>

      {/* Estimator & Interactive Tools Strip */}
      <section className="py-16 bg-forest-800 relative overflow-hidden">
        <Image
          src="/images/yard/ICE-5.jpg"
          alt=""
          fill
          sizes="100vw"
          aria-hidden="true"
          className="object-cover opacity-10 pointer-events-none"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-white uppercase tracking-wide mb-4">
            Estimate Your Materials
          </h2>
          <p className="text-forest-100 text-lg mb-8 max-w-2xl mx-auto">
            Use our free deck, fence, and siding calculators to get an instant
            board count &mdash; then send your material list straight to our
            yard for a mill-direct quote.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/estimators?tab=deck"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-all shadow-md hover:shadow-lg block w-full sm:w-auto"
            >
              Deck Estimator
            </Link>
            <Link
              href="/estimators?tab=fence"
              className="bg-white hover:bg-offwhite text-forest-900 px-8 py-3.5 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-all shadow-md hover:shadow-lg block w-full sm:w-auto"
            >
              Fence Estimator
            </Link>
            <Link
              href="/estimators?tab=siding"
              className="border-2 border-amber-400 text-amber-300 hover:bg-amber-400 hover:text-forest-900 px-8 py-3.5 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors block w-full sm:w-auto"
            >
              Siding Estimator
            </Link>
          </div>

          {/* Interactive AI Visualizer Callout Card */}
          <div className="mt-10 max-w-3xl mx-auto rounded-xl bg-forest-900/75 border border-forest-600/80 p-5 sm:p-6 text-left shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-amber-300 text-xs font-bold uppercase tracking-[0.18em] mb-1">
                Interactive Design Tool
              </p>
              <h3 className="font-[family-name:var(--font-heading)] text-xl sm:text-2xl font-bold text-white uppercase tracking-wide">
                AI Cedar Project Visualizer
              </h3>
              <p className="text-forest-100 text-sm mt-1 leading-relaxed">
                Upload a photo of your home, porch, or yard to preview real
                cedar siding, decking, or privacy fence profiles before you
                order.
              </p>
            </div>
            <Link
              href="/visualizer"
              className="shrink-0 bg-amber-500 hover:bg-amber-400 text-forest-900 px-6 py-3 rounded font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider text-center transition-colors shadow-sm"
            >
              Try Visualizer &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Supply chain story */}
      <section className="py-16 bg-offwhite">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-6">
                Why Our Prices Are Different
              </h2>
              <p className="text-charcoal leading-relaxed mb-4">
                Indian Creek Exchange has partnered with Kennon Lumber right
                here in Elgin to build a direct mill supply chain. The cedar in
                our yard goes straight from the source to you &mdash; no
                distributors, no wholesalers, and no stacked retail markups.
              </p>
              <p className="text-charcoal leading-relaxed mb-4">
                Mill-direct pricing means what you pay reflects actual lumber
                value &mdash; not a big-box chain&apos;s margin. Special volume
                pricing is available on bulk orders for contractors, ranchers,
                and subdivision builders.
              </p>
              <p className="text-charcoal leading-relaxed mb-6">
                Indian Creek Exchange is the closest cedar supplier to the
                Wallowa Mountains, and the most affordable one for hundreds of
                miles.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/about"
                  className="inline-block bg-forest-700 hover:bg-forest-800 text-white px-6 py-3 rounded font-bold text-sm uppercase tracking-wider transition-colors"
                >
                  Our Story
                </Link>
                <Link
                  href="/gallery"
                  className="inline-block border-2 border-forest-700 text-forest-800 hover:bg-forest-700 hover:text-white px-6 py-3 rounded font-bold text-sm uppercase tracking-wider transition-colors"
                >
                  Tour the Elgin Yard
                </Link>
              </div>
            </div>
            <div className="relative h-80 lg:h-96 rounded-xl overflow-hidden shadow-xl bg-forest-900">
              <Image
                src="/images/yard/ICE-10.jpg"
                alt="Heavy rough-sawn golden cedar timbers stacked mill-direct at Indian Creek Exchange in Elgin, Oregon"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews Strip (no AggregateRating JSON-LD) */}
      <GoogleReviewsStrip />

      {/* Regional Delivery Map Highlight */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-200 bg-offwhite">
                <Image
                  src="/images/maps/service-area-map.webp"
                  alt="Indian Creek Exchange regional cedar lumber delivery map serving Elgin, La Grande, Enterprise, Wallowas, Baker City, Pendleton, Walla Walla, and Tri-Cities"
                  width={1600}
                  height={900}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="w-full h-auto block"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <p className="text-amber-700 font-bold text-xs uppercase tracking-[0.2em] mb-2">
                Eastern Oregon &amp; SE Washington
              </p>
              <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-4">
                Yard Pickup &amp; Regional Flatbed Delivery
              </h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                Pick up directly at our Elgin yard or schedule flatbed job-site
                delivery across Northeast Oregon and Southeast Washington.
                Explore delivery options and local pricing by area:
              </p>

              <div className="flex flex-wrap gap-2.5 mb-6">
                {deliveryLocations.map((loc) => (
                  <Link
                    key={loc.href}
                    href={loc.href}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold bg-forest-50 text-forest-800 border border-forest-200 hover:bg-forest-700 hover:text-white hover:border-forest-700 transition-colors"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-amber-500"
                      aria-hidden="true"
                    />
                    {loc.name}
                  </Link>
                ))}
              </div>

              <div className="bg-offwhite rounded-xl p-4 border border-gray-200 text-sm text-charcoal space-y-1">
                <p className="font-bold text-forest-900">
                  810 Inkwood St, Elgin, OR 97827
                </p>
                <p className="text-gray-700">
                  Mon&ndash;Fri 8:00 AM &ndash; 5:00 PM &bull; Sat 9:00 AM
                  &ndash; 2:00 PM &bull; Sun Closed
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-wood-800 text-white text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0) 70%)",
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold uppercase tracking-wide mb-4">
            Ready to Build?
          </h2>
          <p className="text-wood-100 text-lg mb-8">
            Whether it&apos;s a fence, a deck, bevel lap siding, or an entire
            Wallowa cabin &mdash; we have the cedar and the mill-direct price.
            Get a free, no-obligation quote today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/quote"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-all shadow-md hover:shadow-lg block w-full sm:w-auto"
            >
              Request a Quote
            </Link>
            <a
              href="tel:+15418051190"
              className="border-2 border-white text-white hover:bg-white hover:text-wood-900 px-8 py-3.5 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors block w-full sm:w-auto"
            >
              Call (541) 805-1190
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
