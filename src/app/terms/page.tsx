import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of service, lumber quote conditions, material estimator disclaimers, natural wood variation, and return policies for Indian Creek Exchange in Elgin, Oregon.",
  alternates: { canonical: "/terms" },
  openGraph: {
    title: "Terms of Service | Indian Creek Exchange",
    description:
      "Quotes, commodity lumber pricing, material estimator disclaimers, natural wood variation, delivery terms, and return policies for Indian Creek Exchange.",
    url: "/terms",
    type: "website",
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Indian Creek Exchange Terms of Service",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service | Indian Creek Exchange",
    description:
      "Terms of service, material estimator disclaimers, and lumber sales conditions for Indian Creek Exchange in Elgin, OR.",
    images: ["/images/og/og-default.jpg"],
  },
};

export default function TermsOfServicePage() {
  return (
    <div className="bg-offwhite min-h-screen py-14 sm:py-16">
      <div className="max-w-4xl mx-auto px-4">
        <article className="bg-white p-8 md:p-12 shadow-sm rounded-xl border border-gray-200">
          <h1 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-3">
            Terms of Service
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            Last Updated: December 2026
          </p>

          <p className="text-gray-700 leading-relaxed mb-6">
            Welcome to Indian Creek Exchange. By accessing or using{" "}
            <span className="font-medium text-charcoal">
              https://www.indian-creek-exchange.com
            </span>{" "}
            or requesting quotes and building materials from our yard in Elgin,
            Oregon, you agree to these Terms of Service. Please read them
            carefully.
          </p>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            1. Quotes, Commodity Pricing &amp; Availability
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            All quotes provided through our website forms, online estimators, or
            over the telephone are non-binding estimates based on the
            information provided at the time of inquiry. Lumber is a commodity
            subject to mill supply and market fluctuations, and prices or stock
            availability may change without notice. This website does not
            process online payments; a quote becomes binding only upon written
            confirmation and payment at our yard or via an executed sales order.
          </p>

          <h2
            id="estimator-disclaimer"
            className="scroll-mt-32 font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4"
          >
            2. Material Estimator &amp; Visual Guide Disclaimers
          </h2>
          <div className="space-y-4 text-gray-700 leading-relaxed mb-4">
            <p>
              Our online deck, fence, siding, and board-foot{" "}
              <Link
                href="/estimators"
                className="text-forest-700 font-semibold underline underline-offset-2 hover:text-amber-700"
              >
                Material Estimators
              </Link>
              , visual reference diagrams, downloadable industry PDFs, and
              step-by-step cedar how-to guides are provided strictly as{" "}
              <strong>planning illustrations and preliminary estimates only</strong>.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-950 space-y-2">
              <p>
                <strong>Illustrative Reference Photos &amp; Diagrams:</strong>{" "}
                Product showcase imagery and profile diagrams do not represent
                guaranteed board color, stain appearance, or exact milled
                geometry. Natural Western Red Cedar, Incense Cedar, Alaskan
                Yellow Cedar, Redwood, Poplar, and Pine inherently vary in grain
                figure, knot structure, heartwood/sapwood coloration,
                weathering, and jobsite lighting conditions.
              </p>
              <p>
                <strong>Verify Quantities &amp; Code Compliance:</strong>{" "}
                Material takeoff calculators do not constitute structural
                engineering, architectural design, or building code
                certification. Span tables, footing depths, frost lines, snow
                loads, wind loads, guardrail heights, and fastener schedules
                vary across Oregon and Washington jurisdictions. Final
                quantities, grades, and structural specifications must be
                verified by your builder, local building department, or our
                Elgin yard team before purchasing materials or starting
                construction.
              </p>
            </div>
            <p>
              We encourage homeowners and contractors to inspect actual lumber
              bundles in person at{" "}
              <strong>810 Inkwood St, Elgin, OR 97827</strong> or call{" "}
              <a
                href="tel:+15418051190"
                className="text-forest-700 font-semibold hover:underline"
              >
                (541) 805-1190
              </a>{" "}
              before finalizing your order.
            </p>
          </div>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            3. Lumber Dimensions, Grading &amp; Natural Variation
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Lumber dimensions listed on this website (such as 1x6, 2x4, 5/4x6,
            or 4x4) are &ldquo;nominal&rdquo; industry sizes unless expressly
            noted as full rough-sawn dimensions. Surfaced (S4S or S1S2E) lumber
            measures smaller in finished width and thickness according to
            standard Western lumber grading rules. Natural Western Red Cedar,
            Incense Cedar, Alaskan Yellow Cedar, Redwood, Poplar, and Pine
            inherently vary in color, grain, heartwood/sapwood tone, tight
            knots, moisture content, and minor surface checking. Natural wood
            variation within the purchased grade specification does not
            constitute a product defect.
          </p>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            4. Returns, Restocking &amp; Custom Milling Orders
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Standard in-stock lumber items may be returned within 14 days of
            purchase if they remain uncut, clean, dry, unstained, and in
            resalable condition with proof of purchase. Approved returns may be
            subject to a restocking fee. Custom-milled orders, specialty timbers
            sourced through mill partners, special-order profiles, and clearance
            lots are final sale and non-refundable once production or ordering
            begins.
          </p>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            5. Yard Pickup &amp; Regional Delivery Services
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Will-call pickup with forklift loading is available at our Elgin
            yard during posted business hours. Customers are responsible for
            confirming their vehicle or trailer payload capacity and properly
            securing loads prior to leaving the yard. Regional flatbed delivery
            is available for qualifying orders based on distance and order size.
            Delivery schedules are estimates and may be adjusted due to weather,
            mountain pass conditions, road restrictions, or equipment
            availability. Customers must provide a safe, accessible, and clear
            drop zone for delivery trucks.
          </p>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            6. Limitation of Liability
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Indian Creek Exchange supplies building materials only and does not
            perform contracting, installation, or engineering services. To the
            fullest extent permitted by Oregon law, Indian Creek Exchange shall
            not be liable for indirect, incidental, consequential, or project
            delay damages arising from the use of this website, our material
            estimators, or our building materials.
          </p>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            7. Governing Law
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            These Terms of Service are governed by and construed in accordance
            with the laws of the State of Oregon, without regard to conflict of
            law rules. Any dispute arising out of these Terms or purchases from
            Indian Creek Exchange shall be resolved in the state or federal
            courts serving Union County, Oregon.
          </p>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            Contact Information
          </h2>
          <address className="not-italic bg-forest-50 p-6 rounded-lg border border-forest-100 text-gray-800 space-y-1">
            <p className="font-bold text-charcoal">Indian Creek Exchange</p>
            <p>810 Inkwood St</p>
            <p>Elgin, OR 97827</p>
            <p>
              Hours: Mon&ndash;Fri 8:00 AM &ndash; 5:00 PM &middot; Sat 9:00 AM
              &ndash; 2:00 PM &middot; Sun Closed
            </p>
            <p>
              Phone:{" "}
              <a
                href="tel:+15418051190"
                className="text-forest-700 font-semibold hover:text-amber-700 transition-colors"
              >
                (541) 805-1190
              </a>
            </p>
          </address>

          <div className="mt-8 pt-6 border-t border-gray-200 flex flex-wrap gap-6 text-sm font-semibold">
            <Link
              href="/privacy"
              className="text-forest-700 hover:text-amber-700 underline underline-offset-4"
            >
              Read our Privacy Policy &rarr;
            </Link>
            <Link
              href="/contact"
              className="text-forest-700 hover:text-amber-700 underline underline-offset-4"
            >
              Contact &amp; Directions &rarr;
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
