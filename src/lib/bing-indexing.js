import {
  BING_INDEXNOW_ENABLED,
  BING_INDEXNOW_ENDPOINT,
  BING_INDEXNOW_KEY,
  BING_INDEXNOW_KEY_PATH,
  SITE_URL,
} from "@/lib/config";
import { buildAbsoluteBlogUrl } from "@/lib/google-indexing";

function normalizeOrigin(value = "") {
  return String(value).replace(/\/+$/, "");
}

function normalizeKey(value = "") {
  return String(value).trim();
}

function parseUrl(value) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

export function isBingIndexingConfigured() {
  if (String(BING_INDEXNOW_ENABLED).toLowerCase() !== "true") {
    return false;
  }

  const key = normalizeKey(BING_INDEXNOW_KEY);
  return key.length >= 8;
}

export function getBingKeyLocation() {
  const baseUrl = normalizeOrigin(SITE_URL);
  const path = BING_INDEXNOW_KEY_PATH.startsWith("/")
    ? BING_INDEXNOW_KEY_PATH
    : `/${BING_INDEXNOW_KEY_PATH}`;

  return `${baseUrl}${path}`;
}

function assertUrlMatchesSite(url) {
  const site = parseUrl(SITE_URL);
  const target = parseUrl(url);

  if (!site || !target) {
    throw new Error("Invalid SITE_URL or target URL");
  }

  if (site.hostname !== target.hostname) {
    throw new Error(`IndexNow only supports this host: ${site.hostname}`);
  }
}

export async function publishBingUrlNotification(url) {
  if (!isBingIndexingConfigured()) {
    return { skipped: true, reason: "missing_credentials" };
  }

  assertUrlMatchesSite(url);

  const response = await fetch(BING_INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      host: new URL(SITE_URL).hostname,
      key: normalizeKey(BING_INDEXNOW_KEY),
      keyLocation: getBingKeyLocation(),
      urlList: [url],
    }),
  });

  const data = await response.text();

  if (!response.ok) {
    throw new Error(`Bing IndexNow request failed: ${data || response.status}`);
  }

  return {
    ok: true,
    status: response.status,
    body: data,
  };
}

export async function publishBingUrlsNotification(urls = []) {
  if (!isBingIndexingConfigured()) {
    return { skipped: true, reason: "missing_credentials" };
  }

  const filteredUrls = [...new Set(urls.filter(Boolean))];

  if (filteredUrls.length === 0) {
    return { skipped: true, reason: "no_urls" };
  }

  for (const url of filteredUrls) {
    assertUrlMatchesSite(url);
  }

  const response = await fetch(BING_INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      host: new URL(SITE_URL).hostname,
      key: normalizeKey(BING_INDEXNOW_KEY),
      keyLocation: getBingKeyLocation(),
      urlList: filteredUrls,
    }),
  });

  const data = await response.text();

  if (!response.ok) {
    throw new Error(`Bing IndexNow batch request failed: ${data || response.status}`);
  }

  return {
    ok: true,
    status: response.status,
    submitted: filteredUrls.length,
    body: data,
  };
}

export async function publishBlogToBing(blog) {
  const url = typeof blog === "string" ? blog : buildAbsoluteBlogUrl(blog);
  return publishBingUrlNotification(url);
}
