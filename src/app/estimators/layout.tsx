import type { Metadata } from "next";

const SITE_URL = "https://www.indian-creek-exchange.com";
const PAGE_TITLE =
  "Material Estimators — Deck, Fence, Siding & Board-Foot Calculators";
const PAGE_DESCRIPTION =
  "Free cedar material calculators for decks, fences, siding, and board feet. Get itemized lumber, hardware, and concrete lists from our Elgin, OR yard.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/estimators" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/estimators`,
    siteName: "Indian Creek Exchange",
    title: `${PAGE_TITLE} | Indian Creek Exchange`,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Indian Creek Exchange cedar lumber material estimators in Elgin, Oregon",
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
      name: "Material Estimators",
      item: `${SITE_URL}/estimators`,
    },
  ],
};

export default function EstimatorsLayout({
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
