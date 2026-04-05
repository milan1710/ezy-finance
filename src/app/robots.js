import { SITE_URL } from "@/lib/config";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    host: SITE_URL,
    sitemap: [
      `${SITE_URL}/sitemap.xml`,
      `${SITE_URL}/page-sitemap.xml`,
      `${SITE_URL}/news-sitemap.xml`,
    ],
  };
}
