import type { Metadata } from "next";

const SITE_URL = "https://www.indian-creek-exchange.com";

export const metadata: Metadata = {
  title: "Cedar Resources — Visual Guides, PDFs & How-To References",
  description:
    "Free visual cedar profile charts, deck and fence framing diagrams, vendor-neutral WWPA & WRCLA installation PDFs, and step-by-step cedar building guides from Indian Creek Exchange in Elgin, OR.",
  alternates: { canonical: "/resources" },
  openGraph: {
    title:
      "Cedar Resources — Visual Guides, PDFs & How-To References | Indian Creek Exchange",
    description:
      "Visual cedar siding and decking charts, deck & fence framing anatomy diagrams, WRCLA & WWPA installation PDFs, and step-by-step building guides.",
    url: "/resources",
    type: "website",
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Indian Creek Exchange Cedar Resources and Installation Guides",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Cedar Resources — Visual Guides, PDFs & How-To References | Indian Creek Exchange",
    description:
      "Visual cedar profile charts, framing anatomy diagrams, verified WRCLA & WWPA PDFs, and step-by-step building guides.",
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
      name: "Resources",
      item: `${SITE_URL}/resources`,
    },
  ],
};

export default function ResourcesLayout({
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
