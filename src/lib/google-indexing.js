import { createSign } from "node:crypto";
import { GOOGLE_INDEXING_ENABLED, SITE_URL } from "@/lib/config";
import { generateBlogUrlFromBlog } from "@/utils/slugify";

const GOOGLE_OAUTH_AUDIENCE = "https://oauth2.googleapis.com/token";
const GOOGLE_INDEXING_SCOPE = "https://www.googleapis.com/auth/indexing";
const GOOGLE_INDEXING_ENDPOINT = "https://indexing.googleapis.com/v3/urlNotifications:publish";

function base64UrlEncode(value) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function normalizePrivateKey(privateKey = "") {
  return privateKey.replace(/\\n/g, "\n").trim();
}

function readServiceAccountFromEnv() {
  const rawJson = process.env.GOOGLE_INDEXING_SERVICE_ACCOUNT_JSON;

  if (rawJson) {
    const parsed = JSON.parse(rawJson);

    return {
      clientEmail: parsed.client_email,
      privateKey: normalizePrivateKey(parsed.private_key || ""),
      tokenUri: parsed.token_uri || GOOGLE_OAUTH_AUDIENCE,
    };
  }

  return {
    clientEmail: process.env.GOOGLE_INDEXING_CLIENT_EMAIL || "",
    privateKey: normalizePrivateKey(process.env.GOOGLE_INDEXING_PRIVATE_KEY || ""),
    tokenUri: process.env.GOOGLE_INDEXING_TOKEN_URI || GOOGLE_OAUTH_AUDIENCE,
  };
}

export function isGoogleIndexingConfigured() {
  if (String(GOOGLE_INDEXING_ENABLED).toLowerCase() !== "true") {
    return false;
  }

  const serviceAccount = readServiceAccountFromEnv();

  return Boolean(serviceAccount.clientEmail && serviceAccount.privateKey);
}

async function getGoogleAccessToken() {
  const { clientEmail, privateKey, tokenUri } = readServiceAccountFromEnv();

  if (!clientEmail || !privateKey) {
    throw new Error("Google Indexing credentials are not configured");
  }

  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: clientEmail,
    scope: GOOGLE_INDEXING_SCOPE,
    aud: tokenUri,
    exp: now + 3600,
    iat: now,
  };

  const unsignedToken = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(JSON.stringify(payload))}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsignedToken);
  signer.end();

  const signature = signer
    .sign(privateKey, "base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

  const assertion = `${unsignedToken}.${signature}`;
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const response = await fetch(tokenUri, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const data = await response.json();

  if (!response.ok || !data?.access_token) {
    throw new Error(
      `Failed to obtain Google access token: ${data?.error_description || data?.error || response.status}`
    );
  }

  return data.access_token;
}

export function buildAbsoluteBlogUrl(blog) {
  if (!blog?.slug) {
    throw new Error("Cannot build blog URL without a slug");
  }

  return `${SITE_URL}${generateBlogUrlFromBlog(blog)}`;
}

export async function publishUrlNotification(url, type = "URL_UPDATED") {
  if (!isGoogleIndexingConfigured()) {
    return { skipped: true, reason: "missing_credentials" };
  }

  const accessToken = await getGoogleAccessToken();
  const response = await fetch(GOOGLE_INDEXING_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, type }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      `Google Indexing API request failed: ${data?.error?.message || response.status}`
    );
  }

  return data;
}

export async function publishBlogIndexNotification(blog, type = "URL_UPDATED") {
  const url = typeof blog === "string" ? blog : buildAbsoluteBlogUrl(blog);
  return publishUrlNotification(url, type);
}
