import { DEFAULT_DESCRIPTION, GOOGLE_NEWS_LANGUAGE, RSS_FEED_LANGUAGE, SITE_NAME, SITE_URL } from "@/lib/config";
import { generateBlogUrlFromBlog, getCategoryName } from "@/utils/slugify";

export const SITE_ORIGIN = (SITE_URL || "https://ezyfinance.info").replace(/\/+$/, "");
export const PUBLICATION_NAME = SITE_NAME;
export { GOOGLE_NEWS_LANGUAGE };
export const FEED_LANGUAGE = RSS_FEED_LANGUAGE;
export const DEFAULT_AUTHOR = PUBLICATION_NAME;
export const DEFAULT_IMAGE_PATH = "/thumbnail/template.png";
export const DEFAULT_IMAGE_WIDTH = 1200;
export const DEFAULT_IMAGE_HEIGHT = 675;
export const XML_CACHE_SECONDS = 300;
export const NEWS_WINDOW_MS = 48 * 60 * 60 * 1000;
export const MAX_NEWS_SITEMAP_URLS = 1000;

export function escapeXml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function stripHtml(value = "") {
  return String(value).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function toCanonicalUrl(value = "/", baseUrl = SITE_ORIGIN) {
  if (!value) {
    return baseUrl;
  }

  if (/^https?:\/\//i.test(value)) {
    return value.replace(/(?<!:)\/+$/, "");
  }

  const normalizedPath = value.startsWith("/") ? value : `/${value}`;
  return `${baseUrl}${normalizedPath}`.replace(/(?<!:)\/+$/, "");
}

export function getCanonicalBlogUrl(blog) {
  return toCanonicalUrl(generateBlogUrlFromBlog(blog));
}

export function getCanonicalImageUrl(blog) {
  const image = blog?.image || blog?.thumbnail || DEFAULT_IMAGE_PATH;
  return toCanonicalUrl(image);
}

export function formatDateToISTISO(value) {
  const date = new Date(value || Date.now());

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const istDate = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  const year = istDate.getUTCFullYear();
  const month = String(istDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(istDate.getUTCDate()).padStart(2, "0");
  const hours = String(istDate.getUTCHours()).padStart(2, "0");
  const minutes = String(istDate.getUTCMinutes()).padStart(2, "0");
  const seconds = String(istDate.getUTCSeconds()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}+05:30`;
}

export function getFeedDescription(blog) {
  const fallback = DEFAULT_DESCRIPTION;
  return blog?.excerpt || stripHtml(blog?.content || fallback).slice(0, 320) || fallback;
}

export function getPrimaryDate(blog) {
  return blog?.publishedAt || blog?.createdAt || new Date();
}

export function getAuthorName(blog) {
  return blog?.author || DEFAULT_AUTHOR;
}

export function getCategoryLabel(blog) {
  return getCategoryName(blog?.category) || "News";
}

export function buildXmlCacheControl(maxAge = XML_CACHE_SECONDS) {
  return `public, max-age=0, s-maxage=${maxAge}, stale-while-revalidate=${maxAge}`;
}
