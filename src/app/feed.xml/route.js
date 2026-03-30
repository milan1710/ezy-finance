import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import "../../styles/globals.css";

export const metadata = {
  title: "Ezy News - Breaking News RSS Feed",
  description: "Read the latest breaking news, India coverage, world updates, tech stories, and business headlines from Ezy News.",
  keywords: "breaking news RSS, India news feed, world news feed, tech news RSS, business news RSS",
  authors: [{ name: "Ezy News" }],
  metadataBase: new URL("https://news.ezydigital.in"),
  openGraph: {
    title: "Ezy News - Breaking News RSS Feed",
    description: "Fast headlines and readable updates across India, world, tech, business, and sports.",
    url: "https://news.ezydigital.in",
    siteName: "Ezy News",
    images: [
      {
        url: "/thumbnail/template.png",
        width: 1200,
        height: 630,
        alt: "Ezy News RSS Feed"
      }
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ezy News - Breaking News RSS Feed",
    description: "Fast headlines and readable updates across India, world, tech, business, and sports.",
    images: ["/thumbnail/template.png"],
    creator: "@ezydigital",
    site: "@ezydigital",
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
    canonical: "https://news.ezydigital.in",
    types: {
      'application/rss+xml': [
        { url: '/feed.xml', title: 'RSS Feed' },
      ],
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="alternate" type="application/rss+xml" title="Ezy News RSS Feed" href="/feed.xml" />
      </head>
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
