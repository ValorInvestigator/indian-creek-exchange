import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = "https://www.indian-creek-exchange.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Indian Creek Exchange | Cedar Lumber & Building Materials | Elgin, OR",
    template: "%s | Indian Creek Exchange",
  },
  description:
    "Eastern Oregon's cedar lumber source. Fencing, decking, siding, beams & cabin building supplies direct from the mill — no middlemen. Serving the Wallowas, La Grande & surrounding areas.",
  keywords: [
    "cedar lumber",
    "Elgin Oregon",
    "Wallowa lumber",
    "cedar fencing",
    "cedar decking",
    "cedar siding",
    "building materials",
    "cabin supplies",
    "La Grande lumber",
    "cedar fencing supply La Grande",
    "custom milling Wallowa Mountains",
    "lumber yard Elgin",
    "Western Red Cedar",
    "Incense Cedar",
    "lumber Eastern Oregon",
    "lumber Tri-Cities",
    "cedar lumber Kennewick",
    "fencing materials Walla Walla",
    "bulk lumber contractor Eastern Oregon",
    "cedar supplier Wallowa County",
    "building materials Baker City",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Indian Creek Exchange",
    title:
      "Indian Creek Exchange | Cedar Lumber & Building Materials | Elgin, OR",
    description:
      "Eastern Oregon's cedar lumber source. Fencing, decking, siding, beams & cabin supplies direct from the mill — no middlemen.",
    images: [
      {
        url: "/images/yard/aerial-yard.jpg",
        width: 1600,
        height: 1067,
        alt: "Indian Creek Exchange lumber yard in Elgin, Oregon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Indian Creek Exchange | Cedar Lumber | Elgin, OR",
    description:
      "Cedar fencing, decking, siding, beams & cabin supplies direct from the mill. Serving Eastern Oregon.",
    images: ["/images/yard/aerial-yard.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
  verification: {
    google: "PD0HDOEpUJr3lYl98Qu4VbdVExCDI4Aq-itMb6cwBaE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HardwareStore",
    name: "Indian Creek Exchange",
    description:
      "Cedar lumber yard in Elgin, Oregon. Fencing, decking, siding, beams, and cabin building supplies direct from the mill.",
    url: siteUrl,
    telephone: "+1-541-805-1190",
    address: {
      "@type": "PostalAddress",
      streetAddress: "810 Inkwood St",
      addressLocality: "Elgin",
      addressRegion: "OR",
      postalCode: "97827",
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 45.5651,
      longitude: -117.9174,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "17:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "09:00",
        closes: "14:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Sunday",
        opens: "00:00",
        closes: "00:00",
      },
    ],
    image: `${siteUrl}/images/yard/aerial-yard.jpg`,
    priceRange: "$$",
    areaServed: [
      "Elgin, OR",
      "La Grande, OR",
      "Wallowa, OR",
      "Enterprise, OR",
      "Joseph, OR",
      "Union, OR",
      "Pendleton, OR",
      "Kennewick, WA",
      "Richland, WA",
      "Pasco, WA",
      "Walla Walla, WA",
      "Hermiston, OR",
      "Baker City, OR",
      "Halfway, OR",
      "Lostine, OR",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Cedar Lumber & Building Materials",
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "Cedar Fencing" } },
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "Cedar Siding" } },
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "Cedar Decking" } },
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "Cedar Timbers & Beams" } },
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "Cedar Paneling" } },
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "Douglas Fir Framing" } },
      ],
    },
  };

  // Replace GTM-XXXXXXX with your real Google Tag Manager container ID
  const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {GTM_ID && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`,
            }}
          />
        )}
        {/* Google Ads conversion tracking tag */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=AW-17995024889" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'AW-17995024889');`,
          }}
        />
        {/* Google Ads call conversion tracking (dynamic number swap) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `gtag('config', 'AW-17995024889/i_5NCITcsd4cEPmT2YRD', {
  'phone_conversion_number': '(541) 805-1190'
});`,
          }}
        />
      </head>
      <body className="antialiased font-[family-name:var(--font-body)] text-charcoal bg-offwhite min-h-screen flex flex-col">
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <Header />
        <main>{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
