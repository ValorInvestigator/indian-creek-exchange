import type { Metadata } from "next";

const SITE_URL = "https://www.indian-creek-exchange.com";
const PAGE_TITLE =
  "Bulk & Specialty Cedar Orders — Custom Milling & Volume Pricing";
const PAGE_DESCRIPTION =
  "Bulk cedar lumber, custom milling, and truckload contractor pricing direct from the mill. Serving Eastern Oregon, Tri-Cities, and the Pacific Northwest.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/specialty-orders" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/specialty-orders`,
    siteName: "Indian Creek Exchange",
    title: `${PAGE_TITLE} | Indian Creek Exchange`,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Bulk and specialty cedar lumber orders from Indian Creek Exchange in Elgin, Oregon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | Indian Creek Exchange`,
    description: PAGE_DESCRIPTION,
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
      name: "Specialty & Bulk Orders",
      item: `${SITE_URL}/specialty-orders`,
    },
  ],
};

export default function SpecialtyOrdersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
