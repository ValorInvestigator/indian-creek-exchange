import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import StickyMobileCTA from "@/components/ui/StickyMobileCTA";
import CookieConsent from "@/components/ui/CookieConsent";
import AdTracker from "@/components/analytics/AdTracker";
import {
  ADS_ID,
  CALL_CONVERSION_SEND_TO,
  TRACKED_PHONE_NUMBER,
} from "@/lib/conversions";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-oswald",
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
        url: "/images/og/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Indian Creek Exchange — Mill-Direct Cedar Lumber in Elgin, Oregon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Indian Creek Exchange | Cedar Lumber | Elgin, OR",
    description:
      "Cedar fencing, decking, siding, beams & cabin supplies direct from the mill. Serving Eastern Oregon.",
    images: ["/images/og/og-default.jpg"],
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
  verification: {
    google: "PD0HDOEpUJr3lYl98Qu4VbdVExCDI4Aq-itMb6cwBaE",
  },
};

const rawGtmId = process.env.NEXT_PUBLIC_GTM_ID ?? "";
const GTM_ID = /^GTM-[A-Z0-9]+$/.test(rawGtmId) ? rawGtmId : undefined;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "HardwareStore",
      "@id": `${siteUrl}/#business`,
      name: "Indian Creek Exchange",
      description:
        "Cedar lumber yard in Elgin, Oregon. Fencing, decking, siding, beams, and cabin building supplies direct from the mill.",
      url: siteUrl,
      telephone: "+1-541-805-1190",
      logo: `${siteUrl}/images/logo/ice-mark-light.png`,
      image: `${siteUrl}/images/og/og-default.jpg`,
      priceRange: "$$",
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
        latitude: 45.5582,
        longitude: -117.9184,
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
      ],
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
          {
            "@type": "Offer",
            itemOffered: { "@type": "Product", name: "Cedar Fencing" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Product", name: "Cedar Siding" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Product", name: "Cedar Decking" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Product", name: "Red Grandis Decking" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Product", name: "Cedar Timbers & Beams" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Product", name: "Cedar Paneling" },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Product", name: "Douglas Fir Framing" },
          },
        ],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Indian Creek Exchange",
      publisher: {
        "@id": `${siteUrl}/#business`,
      },
    },
  ],
};

const safeJsonLd = JSON.stringify(structuredData).replace(/</g, "\\u003c");

const googleAdsInitScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
(function(){
  var denied = false;
  try {
    if (navigator.globalPrivacyControl) denied = true;
    if (localStorage.getItem('ice_cookie_consent') === 'essential') denied = true;
  } catch (e) {}
  var state = denied ? 'denied' : 'granted';
  gtag('consent', 'default', {
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: state,
    analytics_storage: state
  });
})();
gtag('js', new Date());
gtag('config', '${ADS_ID}', { allow_enhanced_conversions: true });
gtag('config', '${CALL_CONVERSION_SEND_TO}', {
  phone_conversion_number: '${TRACKED_PHONE_NUMBER}'
});
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${oswald.variable} scroll-smooth`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd }}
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
              title="Google Tag Manager"
            />
          </noscript>
        )}

        <Script id="google-ads-init" strategy="afterInteractive">
          {googleAdsInitScript}
        </Script>
        <Script
          id="google-ads-gtag"
          src={`https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`}
          strategy="afterInteractive"
        />
        {GTM_ID && (
          <Script id="google-tag-manager" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        )}

        <AdTracker />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <StickyMobileCTA />
        <CookieConsent />
        <Analytics />
      </body>
    </html>
  );
}
