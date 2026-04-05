import { Lora, Source_Sans_3 } from "next/font/google";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import AdsterraBanner from "@/components/Ads/AdsterraBanner";
import SocialBarScript from "@/components/Ads/SocialBarScript";
import "../styles/globals.css";
import Script from "next/script";
import { ADSTERRA_EXTRAS, ADSTERRA_PLACEMENT_MAP, isAdPlacementEnabled } from "@/lib/ad-settings";
import { getAdSettings } from "@/lib/ad-settings-server";
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  GOOGLE_SITE_VERIFICATION,
  GA_MEASUREMENT_ID,
  X_HANDLE,
} from "@/lib/config";
import { getNewsFilter } from "@/lib/content-type";

const fontBody = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const fontDisplay = Lora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  category: "Finance News",
  classification: "Finance, Markets, Crypto, Business News",
  keywords: [
    "finance news",
    "stock market news",
    "ipo news",
    "crypto news",
    "business news",
    "banking news",
    "market updates",
  ],
  authors: [{ name: "Milan Soni", url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: "/thumbnail/template.png",
        width: 1200,
        height: 630,
        alt: DEFAULT_TITLE,
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    images: ["/thumbnail/template.png"],
    creator: X_HANDLE,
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
    canonical: SITE_URL,
  },
  verification: {
    google: GOOGLE_SITE_VERIFICATION || undefined,
  },
};

export const dynamic = "force-dynamic";

async function getLatestHeadlines() {
  try {
    const connectDB = (await import("@/lib/mongodb")).default;
    const Blog = (await import("@/models/Blog")).default;

    await connectDB();

    const blogs = await Blog.find(getNewsFilter())
      .sort({ updatedAt: -1, publishedAt: -1, createdAt: -1 })
      .limit(3)
      .lean();

    return JSON.parse(JSON.stringify(blogs));
  } catch (error) {
    console.error("Failed to load latest headlines for navbar", error);
    return [];
  }
}

export default async function RootLayout({ children }) {
  const latestHeadlines = await getLatestHeadlines();
  const adSettings = await getAdSettings();
  const socialBarConfig = ADSTERRA_EXTRAS.find((item) => item.id === "socialBar");
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}#website`,
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    inLanguage: "en-IN",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/thumbnail/template.png`,
      },
    },
  };
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/thumbnail/template.png`,
    },
    sameAs: [`https://x.com/${X_HANDLE.replace(/^@/, "")}`],
  };

  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${fontBody.variable} ${fontDisplay.variable}`}
    >
      <head>
        <link rel="alternate" type="application/rss+xml" title={`${SITE_NAME} RSS Feed`} href={`${SITE_URL}/feed.xml`} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body>
        {GA_MEASUREMENT_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />

            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_MEASUREMENT_ID}');
              `}
            </Script>
          </>
        ) : null}

        <SocialBarScript
          enabled={Boolean(adSettings.globalAdsEnabled && adSettings.socialBar)}
          src={socialBarConfig?.scriptSrc}
        />
        <Navbar latestHeadlines={latestHeadlines} />
        <main>{children}</main>
        <Footer />
        {isAdPlacementEnabled(adSettings, "mobileSticky320x50") ? (
          <AdsterraBanner
            placement={ADSTERRA_PLACEMENT_MAP.mobileSticky320x50}
            slotClassName="ad-slot-mobile"
            wrapperClassName="site-mobile-sticky-ad"
            stickyMobile
            viewport="mobile"
          />
        ) : null}
      </body>
    </html>
  );
}
