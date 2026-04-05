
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
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  GOOGLE_SITE_VERIFICATION,
  GA_MEASUREMENT_ID,
} from "@/lib/config";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Ezy News",
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "breaking news",
    "India news",
    "world news",
    "tech news",
    "business news",
    "sports news",
    "latest headlines",
  ],
  authors: [{ name: "Milan Soni", url: SITE_URL }],
  creator: "Ezy News",
  publisher: "Ezy News",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Ezy News",
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    siteName: "Ezy News",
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
    title: "Ezy News",
    description: DEFAULT_DESCRIPTION,
    images: ["/thumbnail/template.png"],
    creator: "@ezydigital",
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
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: "RSS Feed" },
      ],
    },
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

    const blogs = await Blog.find({})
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

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <meta name="robots" content="index, follow" />
        <meta name="robots" content="max-image-preview:large" />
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
