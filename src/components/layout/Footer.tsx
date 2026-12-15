import Link from "next/link";
import Image from "next/image";
import { locations } from "@/lib/locations";
import { CookiePreferencesButton } from "@/components/ui/CookieConsent";

const productLinks = [
  { name: "Cedar Lumber & Timbers", href: "/products#lumber" },
  { name: "Cedar Fencing", href: "/products#fencing" },
  { name: "Cedar Decking", href: "/products#decking" },
  { name: "Siding & Cladding", href: "/products#siding" },
  { name: "Bulk & Specialty Orders", href: "/specialty-orders" },
];

const estimatorLinks = [
  { name: "Deck Estimator", href: "/estimators?tab=deck" },
  { name: "Fence Estimator", href: "/estimators?tab=fence" },
  { name: "Siding Estimator", href: "/estimators?tab=siding" },
  { name: "Board Foot Calculator", href: "/estimators?tab=board" },
];

const quickLinks = [
  { name: "AI Cedar Visualizer", href: "/visualizer" },
  { name: "Spec Sheets & Guides", href: "/resources" },
  { name: "Project Gallery", href: "/gallery" },
  { name: "About Us", href: "/about" },
  { name: "Contact & Directions", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="bg-forest-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 md:gap-10">
        {/* Brand */}
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-3 mb-4 group">
            <Image
              src="/images/logo/ice-mark-light.png"
              alt="Indian Creek Exchange"
              width={44}
              height={44}
              className="w-11 h-11 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-[family-name:var(--font-heading)] text-xl font-bold tracking-wide leading-tight">
              Indian Creek Exchange
            </span>
          </Link>
          <p className="text-forest-200 text-sm leading-relaxed">
            Eastern Oregon&apos;s cedar lumber source. Mill-direct pricing
            &mdash; no middlemen, no retail markups.
          </p>
        </div>

        {/* Products & Quick Links */}
        <div>
          <h4 className="font-[family-name:var(--font-heading)] text-sm font-bold tracking-wider uppercase mb-4 text-amber-400">
            Products
          </h4>
          <ul className="space-y-2">
            {productLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-forest-200 hover:text-white text-sm transition-colors"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Estimators & Helpful Tools */}
        <div>
          <h4 className="font-[family-name:var(--font-heading)] text-sm font-bold tracking-wider uppercase mb-4 text-amber-400">
            Estimators
          </h4>
          <ul className="space-y-2">
            {estimatorLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-forest-200 hover:text-white text-sm transition-colors"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          <h4 className="font-[family-name:var(--font-heading)] text-sm font-bold tracking-wider uppercase mb-3 mt-7 text-amber-400">
            Quick Links
          </h4>
          <ul className="space-y-2">
            {quickLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-forest-200 hover:text-white text-sm transition-colors"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Service Areas (all 8 linked) */}
        <div>
          <h4 className="font-[family-name:var(--font-heading)] text-sm font-bold tracking-wider uppercase mb-4 text-amber-400">
            Service Areas
          </h4>
          <ul className="space-y-2">
            {locations.map((loc) => (
              <li key={loc.slug}>
                <Link
                  href={`/locations/${loc.slug}`}
                  className="text-forest-200 hover:text-white text-sm transition-colors"
                >
                  {loc.name}, {loc.state}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-[family-name:var(--font-heading)] text-sm font-bold tracking-wider uppercase mb-4 text-amber-400">
            Visit Us
          </h4>
          <address className="not-italic text-forest-200 text-sm space-y-1">
            <p>810 Inkwood St</p>
            <p>Elgin, OR 97827</p>
            <p className="pt-1">
              <a
                href="tel:+15418051190"
                className="text-white hover:text-amber-400 font-semibold transition-colors"
              >
                (541) 805-1190
              </a>
            </p>
          </address>
          <div className="mt-4">
            <h4 className="font-[family-name:var(--font-heading)] text-sm font-bold tracking-wider uppercase mb-2 text-amber-400">
              Hours
            </h4>
            <div className="text-forest-200 text-sm space-y-0.5">
              <p>Mon&ndash;Fri: 8:00 AM &ndash; 5:00 PM</p>
              <p>Saturday: 9:00 AM &ndash; 2:00 PM</p>
              <p>Sunday: Closed</p>
            </div>
          </div>
          <Link
            href="/quote"
            className="inline-block mt-5 bg-amber-500 hover:bg-amber-400 text-forest-900 px-5 py-3 sm:py-2.5 rounded font-[family-name:var(--font-heading)] text-sm font-bold tracking-wider uppercase transition-colors w-full sm:w-auto text-center"
          >
            Get a Quote
          </Link>
        </div>
      </div>

      <div className="border-t border-forest-800 pt-5 pb-24 lg:pb-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-forest-300 text-xs">
          <p>
            &copy; {new Date().getFullYear()} Indian Creek Exchange. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/privacy"
              className="hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              Terms of Service
            </Link>
            <CookiePreferencesButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
