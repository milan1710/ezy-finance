
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import "../styles/globals.css";
import Script from "next/script";
import { Inter } from "next/font/google";
import { SITE_URL, DEFAULT_TITLE, DEFAULT_DESCRIPTION } from "@/lib/config";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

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
    google: "PUT_YOUR_GOOGLE_CODE_HERE",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className} data-scroll-behavior="smooth">
      <head>
        <meta name="robots" content="index, follow" />
        <meta name="robots" content="max-image-preview:large" />
      </head>
      <body>
        {/* Google Analytics Script */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-7VF4QZR1SV"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-7VF4QZR1SV');
          `}
        </Script>

        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
