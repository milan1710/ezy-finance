// Centralized config for environment variables.
// Keep public metadata values safe to import during build, and only validate
// secrets at the point where server-side code actually needs them.

function getEnv(key, fallback = "") {
  return process.env[key] || fallback;
}

export function requireServerEnv(key) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

export const SITE_URL = getEnv(
  "NEXT_PUBLIC_SITE_URL",
  getEnv("BASE_URL", "http://localhost:3200")
);
export const PORT = getEnv("PORT", "3200");
export const AI_API_URL = getEnv("AI_API_URL", "https://api.deepseek.com/v1/chat/completions");
export const UNSPLASH_ACCESS_KEY = getEnv("UNSPLASH_ACCESS_KEY", "");
export const CRON_SCHEDULE = getEnv("CRON_SCHEDULE", "0 * * * *");
export const DEFAULT_TITLE = getEnv("DEFAULT_TITLE", "Ezy News");
export const DEFAULT_DESCRIPTION = getEnv("DEFAULT_DESCRIPTION", "Latest breaking news in Hinglish covering India, world, tech, business, and sports.");
export const AUTHOR_NAME = getEnv("AUTHOR_NAME", "Milan Soni");
export const AUTHOR_EMAIL = getEnv("AUTHOR_EMAIL", "kansaramilan1710@gmail.com");
export const GOOGLE_SITE_VERIFICATION = getEnv("GOOGLE_SITE_VERIFICATION", "");
export const GA_MEASUREMENT_ID = getEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-7VF4QZR1SV");
export const GOOGLE_INDEXING_ENABLED = getEnv("GOOGLE_INDEXING_ENABLED", "false");
export const BING_INDEXNOW_ENABLED = getEnv("BING_INDEXNOW_ENABLED", "false");
export const BING_INDEXNOW_KEY = getEnv("BING_INDEXNOW_KEY", "");
export const BING_INDEXNOW_ENDPOINT = getEnv("BING_INDEXNOW_ENDPOINT", "https://api.indexnow.org/indexnow");
export const BING_INDEXNOW_KEY_PATH = getEnv("BING_INDEXNOW_KEY_PATH", "/bing-indexnow-key.txt");

export function getMongoDbUri() {
  return requireServerEnv("MONGODB_URI");
}

export function getAiApiKey() {
  return requireServerEnv("AI_API_KEY");
}

export function getVapidPublicKey() {
  return requireServerEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY");
}

export function getVapidPrivateKey() {
  return requireServerEnv("VAPID_PRIVATE_KEY");
}

export function getVapidSubject() {
  return getEnv("VAPID_SUBJECT", `mailto:${AUTHOR_EMAIL}`);
}
