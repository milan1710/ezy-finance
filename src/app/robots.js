export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    host: "https://news.ezydigital.in",
    sitemap: [
      "https://news.ezydigital.in/sitemap.xml",
      "https://news.ezydigital.in/page-sitemap.xml",
      "https://news.ezydigital.in/news-sitemap.xml",
      "https://news.ezydigital.in/feed.xml",
    ],
  };
}
