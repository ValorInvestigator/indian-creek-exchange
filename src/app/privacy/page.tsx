import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Indian Creek Exchange handles quote submissions, Google Ads Enhanced Conversions, Cookie Consent Mode v2, Vercel Analytics, and Oregon Consumer Privacy Act (OCPA) rights.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy Policy | Indian Creek Exchange",
    description:
      "Privacy practices, cookie consent preferences, Oregon Consumer Privacy Act (OCPA) rights, and Global Privacy Control (GPC) support for Indian Creek Exchange.",
    url: "/privacy",
    type: "website",
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Indian Creek Exchange Privacy Policy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Indian Creek Exchange",
    description:
      "Privacy practices, cookie consent, and Oregon Consumer Privacy Act (OCPA) disclosures for Indian Creek Exchange.",
    images: ["/images/og/og-default.jpg"],
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-offwhite min-h-screen py-14 sm:py-16">
      <div className="max-w-4xl mx-auto px-4">
        <article className="bg-white p-8 md:p-12 shadow-sm rounded-xl border border-gray-200">
          <h1 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-3">
            Privacy Policy
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            Last Updated: December 14, 2026
          </p>

          <div className="space-y-5 text-gray-700 leading-relaxed">
            <p>
              At Indian Creek Exchange, we respect your privacy and are
              committed to handling your personal information transparently.
              This Privacy Policy explains what information is collected when
              you visit{" "}
              <span className="font-medium text-charcoal">
                https://www.indian-creek-exchange.com
              </span>{" "}
              (the &ldquo;Website&rdquo;), how that information is used, which
              service providers help operate the site, and how you can exercise
              your privacy choices.
            </p>
            <p className="bg-forest-50 border border-forest-100 rounded-lg p-4 text-sm text-forest-900">
              <strong>No Online Payment Processing:</strong> This Website does
              not collect credit card numbers, bank account details, or online
              payments. All quotes and orders are finalized directly with our
              yard team in Elgin, Oregon.
            </p>
          </div>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            1. Information You Provide Through Forms
          </h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p>
              When you submit a Quote Request or Specialty / Custom Milling
              Order inquiry on our Website, you voluntarily provide information
              such as your name, telephone number, email address, project type,
              material specifications, and preferred pickup or delivery
              location.
            </p>
            <p>
              Form submissions are transmitted securely via{" "}
              <strong>Resend</strong> (our transactional email delivery
              provider) and routed to our sales, yard, and custom milling team
              across <strong>Indian Creek Exchange</strong>,{" "}
              <strong>Kennon Lumber</strong>, and{" "}
              <strong>Unity Forest Products</strong> solely so we can check
              inventory, calculate accurate mill-direct quotes, coordinate
              custom milling or delivery, and follow up on your inquiry. We do
              not sell your contact information to unrelated third-party data
              brokers.
            </p>
          </div>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            2. Cookies, Advertising Measurement &amp; Consent Mode v2
          </h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p>
              Our Website uses &ldquo;cookies&rdquo; and similar browser
              technologies governed by our Cookie Consent banner and{" "}
              <strong>Google Consent Mode v2</strong>. Advertising and
              measurement technologies operate according to the consent choices
              you select:
            </p>
            <ul className="list-disc pl-6 space-y-2.5">
              <li>
                <strong>Google Ads (AW-17995024889) &amp; Google Tag Manager:</strong>{" "}
                Used to measure whether visitors who click our search ads submit
                a quote request or call our yard so we can evaluate advertising
                effectiveness.
              </li>
              <li>
                <strong>Google Ads Enhanced Conversions:</strong> When you
                submit a quote or specialty order inquiry with advertising
                consent enabled, your submitted email address and/or phone
                number may be hashed locally in your browser using one-way{" "}
                <strong>SHA-256</strong> cryptographic hashing before being sent
                to Google Ads for conversion matching.
              </li>
              <li>
                <strong>Google Call Conversion Dynamic Phone Forwarding:</strong>{" "}
                When enabled under advertising consent, visitors who arrive from
                a Google Ad may see a temporary Google forwarding number that
                connects directly to our Elgin yard line at{" "}
                <a
                  href="tel:+15418051190"
                  className="text-forest-700 font-semibold hover:underline"
                >
                  (541) 805-1190
                </a>{" "}
                to measure ad-driven phone inquiries.
              </li>
              <li>
                <strong>Campaign Attribution Parameters:</strong> When you
                arrive via an ad link, URL parameters such as UTM tags or click
                identifiers (e.g., GCLID) may be included with your quote
                submission to help us understand which regional campaigns help
                customers find us.
              </li>
            </ul>
          </div>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            3. Website Analytics &amp; Embedded Maps
          </h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <ul className="list-disc pl-6 space-y-2.5">
              <li>
                <strong>Vercel Analytics:</strong> We use Vercel Analytics to
                collect privacy-focused, aggregate page traffic and site
                performance metrics so we can keep our Website fast and easy to
                use without building cross-site advertising profiles.
              </li>
              <li>
                <strong>Google Maps Embed:</strong> Our{" "}
                <Link
                  href="/contact"
                  className="text-forest-700 font-semibold underline underline-offset-2 hover:text-amber-700"
                >
                  Contact &amp; Directions
                </Link>{" "}
                page embeds an interactive Google Map showing our yard at 810
                Inkwood St in Elgin, OR. Loading that embedded map sends
                standard web request data (such as IP address and browser user
                agent) to Google subject to Google&apos;s Privacy Policy.
              </li>
            </ul>
          </div>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            4. Oregon Consumer Privacy Act (OCPA) &amp; Global Privacy Control
            (GPC)
          </h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p>
              Under the <strong>Oregon Consumer Privacy Act (OCPA)</strong> and
              applicable privacy laws, you have the right to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Confirm whether we process your personal data and request access
                to a copy of the personal data we maintain about you.
              </li>
              <li>
                Request correction of inaccurate personal information or
                deletion of personal data you have provided to us, subject to
                applicable legal and recordkeeping exceptions.
              </li>
              <li>
                Opt out of targeted advertising and optional analytics cookies
                at any time.
              </li>
            </ul>
            <p>
              <strong>Global Privacy Control (GPC) &amp; Opt-Out Choices:</strong>{" "}
              You may decline or update advertising and analytics cookies at any
              time through our Website&apos;s cookie consent preferences, or by
              enabling a browser-level{" "}
              <strong>Global Privacy Control (GPC)</strong> signal. When a GPC
              signal is detected, our Website automatically treats it as an
              opt-out request for advertising and optional analytics cookies.
            </p>
            <p>
              To submit a data access, correction, or deletion request, please
              call us at{" "}
              <a
                href="tel:+15418051190"
                className="text-forest-700 font-semibold hover:underline"
              >
                (541) 805-1190
              </a>{" "}
              or visit or write to our Elgin yard at{" "}
              <strong>810 Inkwood St, Elgin, OR 97827</strong>.
            </p>
          </div>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            5. Data Retention &amp; Security
          </h2>
          <p className="text-gray-700 leading-relaxed">
            We retain quote and project inquiry records only as long as
            reasonably necessary to respond to your request, fulfill orders,
            provide customer support, and satisfy tax or business recordkeeping
            obligations. While no internet transmission is 100% immune from
            risk, our Website uses HTTPS encryption and restricts access to
            submitted customer inquiries to authorized team members.
          </p>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal uppercase tracking-wide mt-10 mb-4">
            6. Contact Information &amp; Related Policies
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Questions about this Privacy Policy or how your information is
            handled? Reach our Elgin yard directly:
          </p>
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
              href="/terms"
              className="text-forest-700 hover:text-amber-700 underline underline-offset-4"
            >
              Read our Terms of Service &rarr;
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
