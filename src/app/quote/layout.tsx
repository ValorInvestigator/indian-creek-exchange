import type { Metadata } from "next";

const SITE_URL = "https://www.indian-creek-exchange.com";
const PAGE_TITLE = "Request a Cedar Lumber Quote";
const PAGE_DESCRIPTION =
  "Request a free mill-direct quote on cedar fencing, decking, siding, and timbers from Indian Creek Exchange in Elgin, OR. Fast 24-hour turnaround.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/quote" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/quote`,
    siteName: "Indian Creek Exchange",
    title: `${PAGE_TITLE} | Indian Creek Exchange`,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Request a cedar lumber quote from Indian Creek Exchange in Elgin, Oregon",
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
      name: "Request a Quote",
      item: `${SITE_URL}/quote`,
    },
  ],
};

export default function QuoteLayout({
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
