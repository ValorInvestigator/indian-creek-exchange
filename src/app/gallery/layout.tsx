import type { Metadata } from "next";

const SITE_URL = "https://www.indian-creek-exchange.com";

const PAGE_TITLE = "Lumber Yard & Project Photo Gallery";
const FULL_TITLE = `${PAGE_TITLE} | Indian Creek Exchange`;
const PAGE_DESCRIPTION =
  "Tour our Elgin, OR cedar lumber yard in real photos and video reels — Western Red & Incense Cedar timbers, fencing, decking, bevel lap siding & builds.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/gallery" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/gallery",
    siteName: "Indian Creek Exchange",
    title: FULL_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Indian Creek Exchange cedar lumber yard and project gallery in Elgin, Oregon",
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
      name: "Gallery",
      item: `${SITE_URL}/gallery`,
    },
  ],
};

export default function GalleryLayout({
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
