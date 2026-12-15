import type { Metadata } from "next";

const SITE_URL = "https://www.indian-creek-exchange.com";

const PAGE_TITLE = "Cedar Lumber & Building Products";
const FULL_TITLE = `${PAGE_TITLE} | Indian Creek Exchange`;
const PAGE_DESCRIPTION =
  "Browse 60+ mill-direct cedar & specialty wood products in Elgin, OR: heavy timbers, bevel lap siding, Alaskan Yellow Cedar, decking, fencing, poplar & pine.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/products" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/products",
    siteName: "Indian Creek Exchange",
    title: FULL_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Indian Creek Exchange mill-direct cedar lumber, fencing, decking, and bevel lap siding in Elgin, Oregon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: FULL_TITLE,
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
      name: "Products",
      item: `${SITE_URL}/products`,
    },
  ],
};

const offerCatalogJsonLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "Indian Creek Exchange Cedar Lumber Product Catalog",
  url: `${SITE_URL}/products`,
  description: PAGE_DESCRIPTION,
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
  itemListElement: [
    {
      "@type": "OfferCatalog",
      name: "Cedar Timbers, Beams & Dimension",
      url: `${SITE_URL}/products#lumber`,
    },
    {
      "@type": "OfferCatalog",
      name: "Cedar Siding, Bevel Lap Siding & Paneling",
      url: `${SITE_URL}/products#siding`,
    },
    {
      "@type": "OfferCatalog",
      name: "Cedar & Redwood Decking",
      url: `${SITE_URL}/products#decking`,
    },
    {
      "@type": "OfferCatalog",
      name: "Cedar Fencing, Posts & Rails",
      url: `${SITE_URL}/products#fencing`,
    },
    {
      "@type": "OfferCatalog",
      name: "Custom Milling, Cedar Builds & Wood Care",
      url: `${SITE_URL}/products#custom`,
    },
    {
      "@type": "OfferCatalog",
      name: "Pine Pattern, Poplar & Blue Stain Specialty",
      url: `${SITE_URL}/products#specialty`,
    },
  ],
};

export default function ProductsLayout({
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(offerCatalogJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
