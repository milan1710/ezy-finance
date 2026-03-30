// Centralized config for environment variables

function getEnv(key, fallback, required = false) {
  const value = process.env[key] || fallback;
  if (required && !value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const SITE_URL = getEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000", true);
export const PORT = getEnv("PORT", "3200");
export const MONGODB_URI = getEnv("MONGODB_URI", "", true);
export const AI_API_KEY = getEnv("AI_API_KEY", "", true);
export const AI_API_URL = getEnv("AI_API_URL", "https://api.deepseek.com/v1/chat/completions");
export const RSS_FEED_URL = getEnv("RSS_FEED_URL", "https://feeds.feedburner.com/ndtvnews-top-stories");
export const UNSPLASH_ACCESS_KEY = getEnv("UNSPLASH_ACCESS_KEY", "");
export const CRON_SCHEDULE = getEnv("CRON_SCHEDULE", "*/120 * * * *");
export const DEFAULT_TITLE = getEnv("DEFAULT_TITLE", "Ezy News");
export const DEFAULT_DESCRIPTION = getEnv("DEFAULT_DESCRIPTION", "Latest breaking news in Hinglish covering India, world, tech, business, and sports.");
export const AUTHOR_NAME = getEnv("AUTHOR_NAME", "Milan Soni");
export const AUTHOR_EMAIL = getEnv("AUTHOR_EMAIL", "kansaramilan1710@gmail.com");
