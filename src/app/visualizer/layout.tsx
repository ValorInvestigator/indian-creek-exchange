import type { Metadata } from "next";

const SITE_URL = "https://www.indian-creek-exchange.com";
const PAGE_TITLE = "AI Cedar Project Visualizer";
const PAGE_DESCRIPTION =
  "Preview mill-direct Western Red Cedar and Incense Cedar fencing, bevel siding, board & batten, WP11 shiplap, decking, and heavy timbers from our Elgin, OR yard.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/visualizer" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/visualizer`,
    siteName: "Indian Creek Exchange",
    title: `${PAGE_TITLE} | Indian Creek Exchange`,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "AI Cedar Project Visualizer & Cedar Lookbook — Indian Creek Exchange in Elgin, Oregon",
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
      name: "AI Cedar Project Visualizer",
      item: `${SITE_URL}/visualizer`,
    },
  ],
};

export default function VisualizerLayout({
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
