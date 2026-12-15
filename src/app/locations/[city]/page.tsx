import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { locations, type ServiceLocation } from "@/lib/locations";
import { getDeliveryRouteByCitySlug } from "@/lib/delivery-planner";
import GoogleReviewsStrip from "@/components/reviews/GoogleReviewsStrip";

const SITE_URL = "https://www.indian-creek-exchange.com";

function capitalizeLeadingArticle(text: string): string {
  return text.replace(/^the\b/, "The");
}

function getStandaloneLocationLabel(loc: ServiceLocation): string {
  if (loc.slug === "wallowas") {
    return "The Wallowas & Wallowa County, OR";
  }
  if (loc.slug === "tri-cities") {
    return "Tri-Cities (Kennewick, Pasco, Richland)";
  }
  return loc.headlineLocation;
}

function getHeroLocationLabel(loc: ServiceLocation): string {
  if (loc.slug === "wallowas") {
    return "The Wallowas & Wallowa County, OR";
  }
  if (loc.slug === "tri-cities") {
    return "Tri-Cities (Kennewick, Pasco, Richland)";
  }
  return loc.headlineLocation;
}

function getMetaTitleLocation(loc: ServiceLocation): string {
  if (loc.slug === "wallowas") {
    return "The Wallowas, OR";
  }
  if (loc.slug === "tri-cities") {
    return "Tri-Cities, WA";
  }
  return loc.headlineLocation;
}

function getMetaDescriptionLocation(loc: ServiceLocation): string {
  if (loc.slug === "wallowas") {
    return "the Wallowas & Wallowa County, OR";
  }
  if (loc.slug === "tri-cities") {
    return "Tri-Cities, WA (Kennewick, Pasco, Richland)";
  }
  return loc.headlineLocation;
}

function getShortPlaceName(loc: ServiceLocation): string {
  if (loc.slug === "wallowas") {
    return "Wallowa County";
  }
  return loc.name;
}

function getProjectCtaHeading(loc: ServiceLocation): string {
  if (loc.slug === "wallowas") {
    return "Plan Your Wallowa County Project";
  }
  return `Plan Your ${loc.name} Project`;
}

export function generateStaticParams() {
  return locations.map((loc) => ({
    city: loc.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const location = locations.find((l) => l.slug === city);

  if (!location) {
    return {
      title: "Location Not Found",
      robots: { index: false, follow: false },
    };
  }

  const titleLocation = getMetaTitleLocation(location);
  const descLocation = getMetaDescriptionLocation(location);
  const title = `Cedar Lumber & Fencing in ${titleLocation}`;
  const fullTitle = `${title} | Indian Creek Exchange`;
  const description =
    location.distanceMiles > 0
      ? `Mill-direct Western Red Cedar fencing, decking, siding, and timbers delivered from our Elgin yard to ${descLocation} — ${location.driveTime} from Elgin. Request a quote or call (541) 805-1190.`
      : `Mill-direct Western Red Cedar fencing, decking, siding, and timbers from our Elgin yard at 810 Inkwood St. Request a quote or call (541) 805-1190.`;
  const canonicalPath = `/locations/${location.slug}`;

  return {
    title,
    description,
    keywords: location.keywords,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalPath,
      type: "website",
      images: [
        {
          url: "/images/og/og-default.jpg",
          width: 1200,
          height: 630,
          alt: `Indian Creek Exchange mill-direct cedar lumber serving ${getStandaloneLocationLabel(location)}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/images/og/og-default.jpg"],
    },
  };
}

const localProducts = [
  {
    title: "Cedar Fencing",
    description:
      "Dog-ear and flat-top pickets, 4x4 & 6x6 posts, and sturdy rails milled to stand up to high-desert gusts and mountain winters.",
    href: "/products#fencing",
    cta: "Explore Fencing",
  },
  {
    title: "Cedar Siding & Lap Siding",
    description:
      "Bevel lap siding, board-and-batten, WP4 tongue-and-groove, channel rustic, and shiplap profiles ready for residential and cabin builds.",
    href: "/products#siding",
    cta: "Explore Siding",
  },
  {
    title: "Cedar & Redwood Decking",
    description:
      "5/4x6 architectural knotty cedar, #3 & Better cedar, and California Redwood decking for long-lasting outdoor living spaces.",
    href: "/products#decking",
    cta: "Explore Decking",
  },
  {
    title: "Heavy Cedar Timbers & Beams",
    description:
      "Rough-sawn Western Red and Incense Cedar timbers, exposed beams, and custom milling dimensions cut to your jobsite specs.",
    href: "/products#lumber",
    cta: "Explore Timbers",
  },
];

export default async function LocationPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const location = locations.find((l) => l.slug === city);

  if (!location) {
    notFound();
  }

  const deliveryRoute = getDeliveryRouteByCitySlug(city);
  const standaloneLabel = getStandaloneLocationLabel(location);
  const heroLabel = getHeroLocationLabel(location);
  const shortPlaceName = getShortPlaceName(location);
  const ctaHeading = getProjectCtaHeading(location);

  const displayMiles = deliveryRoute
    ? deliveryRoute.roadMiles
    : location.distanceMiles;
  const displayAltMiles = deliveryRoute?.altRoadMiles;
  const displayDriveLabel = deliveryRoute
    ? deliveryRoute.driveTime
    : location.driveTime;
  const cleanedCorridor = deliveryRoute
    ? deliveryRoute.corridor.replace(/^From Elgin Yard:\s*/i, "")
    : location.route;

  const deliveryQuery = encodeURIComponent(
    `${shortPlaceName}, ${location.state}`
  );
  const neighboringLocations = locations.filter(
    (loc) => loc.slug !== location.slug
  );

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Mill-Direct Cedar Lumber & Fencing Supply in ${standaloneLabel}`,
    serviceType: "Cedar Lumber Supply, Custom Milling & Jobsite Delivery",
    description: location.localContext,
    url: `${SITE_URL}/locations/${location.slug}`,
    provider: {
      "@type": "HardwareStore",
      name: "Indian Creek Exchange",
      url: SITE_URL,
      telephone: "+1-541-805-1190",
      address: {
        "@type": "PostalAddress",
        streetAddress: "810 Inkwood St",
        addressLocality: "Elgin",
        addressRegion: "OR",
        postalCode: "97827",
        addressCountry: "US",
      },
    },
    areaServed: {
      "@type": "Place",
      name: standaloneLabel,
      address: {
        "@type": "PostalAddress",
        addressLocality: shortPlaceName,
        addressRegion: location.state,
        addressCountry: "US",
      },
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
        name: "Service Areas",
        item: `${SITE_URL}/about#service-area`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: standaloneLabel,
        item: `${SITE_URL}/locations/${location.slug}`,
      },
    ],
  };

  return (
    <div className="bg-offwhite min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Localized Hero */}
      <section className="bg-forest-800 py-16 lg:py-24 relative overflow-hidden">
        <Image
          src="/images/yard/ICE-10.jpg"
          alt={`Mill-direct cedar timbers and lumber bundles at Indian Creek Exchange serving ${standaloneLabel}`}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 text-sm text-forest-200 flex flex-wrap items-center gap-2"
          >
            <Link href="/" className="hover:text-amber-300 transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/about#service-area"
              className="hover:text-amber-300 transition-colors"
            >
              Service Areas
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">{standaloneLabel}</span>
          </nav>

          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl lg:text-6xl font-bold text-white uppercase tracking-wide">
            Cedar Lumber in{" "}
            <span className="text-amber-400">{heroLabel}</span>
          </h1>
          <p className="mt-6 text-forest-100 text-lg md:text-xl max-w-2xl leading-relaxed">
            Mill-direct Western Red Cedar fencing, decking, siding, and heavy
            timbers supplied from our Elgin lumber yard to builders and
            homeowners across {location.region}.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Link
              href={`/quote?delivery=${deliveryQuery}`}
              className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded-lg font-bold text-sm uppercase tracking-wider transition-all shadow-md hover:-translate-y-0.5"
            >
              Get a Delivery Quote
            </Link>
            <a
              href="tel:+15418051190"
              aria-label="Call Indian Creek Exchange at (541) 805-1190"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/85 text-white hover:bg-white hover:text-forest-900 px-7 py-3.5 rounded-lg font-bold text-sm uppercase tracking-wider transition-colors"
            >
              <svg
                className="w-4 h-4 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              (541) 805-1190
            </a>
          </div>
        </div>
      </section>

      {/* Drive Time & Route Strip */}
      <section className="bg-forest-900 text-white border-b border-forest-700">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <div className="grid sm:grid-cols-3 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-forest-700">
            <div className="pt-2 sm:pt-0 sm:pr-4">
              <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                Drive Time from Elgin Yard
              </p>
              <p className="text-base font-bold mt-1">
                {displayMiles > 0
                  ? `${displayDriveLabel} (~${displayMiles} miles)`
                  : "Local Mill-Direct Yard"}
              </p>
            </div>
            <div className="pt-3 sm:pt-0 sm:px-4">
              <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                Highway Corridor (From Elgin Yard)
              </p>
              <p className="text-base font-bold mt-1">{cleanedCorridor}</p>
            </div>
            <div className="pt-3 sm:pt-0 sm:pl-4">
              <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                Elgin Yard &amp; Will-Call
              </p>
              <p className="text-base font-bold mt-1">
                810 Inkwood St, Elgin, OR 97827
              </p>
              <p className="text-xs text-forest-200 mt-0.5">
                Mon&ndash;Fri 8:00 AM &ndash; 5:00 PM &middot; Sat 9:00 AM
                &ndash; 2:00 PM
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Local Context & Verified Route & Delivery Logistics Callout */}
      <section className="py-16 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide">
                Building with Cedar in {heroLabel}
              </h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                {location.localContext}
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                Indian Creek Exchange works directly with Kennon Lumber right in
                Elgin to cut out distributors and big-box retail markups.
                Contractors, ranchers, and homeowners in{" "}
                <strong className="text-charcoal">{shortPlaceName}</strong> get
                higher-grade cedar lumber, consistent tallies, and genuine
                mill-direct pricing on every order.
              </p>
            </div>

            <div className="lg:col-span-5 bg-wood-50 border border-wood-200 rounded-xl p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                  Route &amp; Delivery Logistics
                </p>
                {deliveryRoute && (
                  <span className="inline-flex items-center rounded-full bg-forest-800 text-amber-300 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                    {deliveryRoute.zoneLabel}
                  </span>
                )}
              </div>

              <h3 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mb-4">
                Getting Materials to {shortPlaceName}
              </h3>

              {/* Verified Route Stats Grid */}
              <dl className="grid grid-cols-2 gap-3 mb-5 bg-white rounded-lg border border-wood-200/80 p-3.5 text-sm">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Distance from Elgin
                  </dt>
                  <dd className="font-bold text-charcoal mt-0.5">
                    {displayMiles > 0
                      ? displayAltMiles
                        ? `~${displayMiles} mi (${displayAltMiles} mi I-84)`
                        : `~${displayMiles} highway miles`
                      : "0 miles (Elgin Yard)"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Typical Drive Time
                  </dt>
                  <dd className="font-bold text-charcoal mt-0.5">
                    {displayDriveLabel}
                  </dd>
                </div>
                <div className="col-span-2 pt-2 border-t border-gray-100">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Highway Corridor (From Elgin Yard)
                  </dt>
                  <dd className="font-semibold text-forest-800 mt-0.5">
                    {cleanedCorridor}
                  </dd>
                </div>
                {deliveryRoute && deliveryRoute.zips.length > 0 && (
                  <div className="col-span-2 pt-2 border-t border-gray-100">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Primary ZIP Codes Served
                    </dt>
                    <dd className="text-xs font-medium text-gray-700 mt-0.5">
                      {deliveryRoute.zips.join(", ")}
                    </dd>
                  </div>
                )}
              </dl>

              {deliveryRoute ? (
                <div className="space-y-3 text-gray-700 text-sm leading-relaxed mb-4">
                  <p>
                    <strong className="text-charcoal">
                      Flatbed Delivery:
                    </strong>{" "}
                    {deliveryRoute.flatbedGuidance}
                  </p>
                  <p>
                    <strong className="text-charcoal">
                      Elgin Yard Pickup:
                    </strong>{" "}
                    {deliveryRoute.pickupGuidance}
                  </p>
                </div>
              ) : (
                <p className="text-gray-700 text-sm sm:text-base leading-relaxed mb-4">
                  {location.deliveryNote}
                </p>
              )}

              {deliveryRoute?.seasonalNote && (
                <div className="mb-5 rounded-lg bg-amber-50 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-950 leading-relaxed">
                  <p className="font-bold uppercase tracking-wider text-[11px] text-amber-900 mb-1">
                    Seasonal Highway &amp; Pass Advisory
                  </p>
                  <p>{deliveryRoute.seasonalNote}</p>
                </div>
              )}

              <ul className="space-y-2 text-sm text-gray-700 mb-6">
                <li className="flex items-start gap-2">
                  <span className="text-forest-700 font-bold" aria-hidden="true">
                    &#10003;
                  </span>
                  <span>
                    Forklift loading at our yard for pickups and contractor
                    trailers
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-forest-700 font-bold" aria-hidden="true">
                    &#10003;
                  </span>
                  <span>
                    Coordinated flatbed delivery for full fence, deck, siding,
                    and cabin packages
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-forest-700 font-bold" aria-hidden="true">
                    &#10003;
                  </span>
                  <span>
                    Custom milling and specialty timber sourcing through our
                    mill partners
                  </span>
                </li>
              </ul>
              <Link
                href={`/quote?delivery=${deliveryQuery}`}
                className="w-full inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 px-6 py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-colors"
              >
                Quote Delivery to {shortPlaceName}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Top Local Products (4 Cards) */}
      <section className="py-16 md:py-20 bg-offwhite">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide">
              Popular Materials in {location.region}
            </h2>
            <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
              In-stock cedar products ready for yard pickup in Elgin or
              scheduled delivery to {getMetaDescriptionLocation(location)}.
            </p>
            <div className="w-24 h-1 bg-amber-500 mx-auto mt-5 rounded-full" />
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {localProducts.map((prod) => (
              <div
                key={prod.title}
                className="bg-white p-7 rounded-xl shadow-sm border border-gray-200/80 hover:shadow-md transition-shadow flex flex-col"
              >
                <h3 className="font-[family-name:var(--font-heading)] font-bold text-xl text-forest-800 uppercase tracking-wide mb-3">
                  {prod.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed mb-6 flex-1">
                  {prod.description}
                </p>
                <Link
                  href={prod.href}
                  className="text-forest-700 hover:text-amber-700 font-bold text-sm uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                >
                  {prod.cta} <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Local Trust & Reviews Strip */}
      <GoogleReviewsStrip compact />

      {/* Regional Service Area Map & Neighboring Communities */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide">
              Eastern Oregon &amp; SE Washington Delivery Radius
            </h2>
            <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
              From our hub at 810 Inkwood St in Elgin, we supply mill-direct
              cedar across a 100-mile radius along OR-82, I-84, US-12, and
              US-395.
            </p>
          </div>

          <div className="max-w-5xl mx-auto mb-10">
            <Image
              src="/images/maps/service-area-map.webp"
              alt="Indian Creek Exchange mill-direct cedar delivery and pickup radius map from Elgin, OR covering La Grande, Enterprise, The Wallowas, Baker City, Pendleton, Walla Walla, and Tri-Cities"
              width={1600}
              height={900}
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="w-full h-auto rounded-xl shadow-md border border-gray-200"
            />
          </div>

          <div className="max-w-5xl mx-auto">
            <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase tracking-wide mb-4 text-center">
              Also Serving Neighboring Communities
            </h3>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {neighboringLocations.map((loc) => (
                <Link
                  key={loc.slug}
                  href={`/locations/${loc.slug}`}
                  className="group bg-offwhite hover:bg-forest-50 border border-gray-200 hover:border-forest-300 rounded-lg p-4 transition-colors flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-charcoal group-hover:text-forest-800">
                      {getStandaloneLocationLabel(loc)}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {loc.driveTime} &middot;{" "}
                      {capitalizeLeadingArticle(loc.region)}
                    </p>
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
          </div>
        </div>
      </section>

      {/* Estimators, Visualizer & Quote CTA Strip */}
      <section className="py-16 md:py-20 bg-forest-900 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-white uppercase tracking-wide mb-4">
            {ctaHeading}
          </h2>
          <p className="text-forest-200 text-lg mb-8 leading-relaxed max-w-2xl mx-auto">
            Preview cedar profiles on your home with our Cedar Project
            Visualizer, use our material estimators to generate a complete
            lumber and hardware takeoff, or send your rough measurements for a
            fast mill-direct quote.
          </p>

          <div className="flex flex-wrap gap-3 justify-center mb-8">
            <Link
              href="/estimators?tab=fence"
              className="bg-forest-800 hover:bg-forest-700 border border-forest-600 text-white px-5 py-3 rounded-lg font-semibold text-sm uppercase tracking-wider transition-colors"
            >
              Fence Estimator
            </Link>
            <Link
              href="/estimators?tab=deck"
              className="bg-forest-800 hover:bg-forest-700 border border-forest-600 text-white px-5 py-3 rounded-lg font-semibold text-sm uppercase tracking-wider transition-colors"
            >
              Deck Estimator
            </Link>
            <Link
              href="/estimators?tab=siding"
              className="bg-forest-800 hover:bg-forest-700 border border-forest-600 text-white px-5 py-3 rounded-lg font-semibold text-sm uppercase tracking-wider transition-colors"
            >
              Siding Estimator
            </Link>
            <Link
              href="/visualizer"
              className="bg-forest-800 hover:bg-forest-700 border border-amber-400/70 text-amber-200 hover:text-white px-5 py-3 rounded-lg font-semibold text-sm uppercase tracking-wider transition-colors"
            >
              Cedar Project Visualizer
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={`/quote?delivery=${deliveryQuery}`}
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded-lg font-bold tracking-wider uppercase transition-colors shadow-md"
            >
              Request a Delivery Quote
            </Link>
            <a
              href="tel:+15418051190"
              aria-label="Call Indian Creek Exchange at (541) 805-1190"
              className="border-2 border-white text-white hover:bg-white hover:text-forest-900 px-8 py-3.5 rounded-lg font-bold tracking-wider uppercase transition-colors"
            >
              (541) 805-1190
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
