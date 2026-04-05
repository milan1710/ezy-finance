import { publishBlogToBing } from "@/lib/bing-indexing";
import { publishBlogIndexNotification } from "@/lib/google-indexing";

function getLogUrl(blog) {
  if (typeof blog === "string") {
    return blog;
  }

  return blog?.slug || "unknown-url";
}

async function safelyRun(label, task) {
  try {
    const result = await task();
    console.log(`[SearchIndexing] ${label} completed`, result);
    return result;
  } catch (error) {
    console.error(`[SearchIndexing] ${label} failed`, error);
    return {
      ok: false,
      error: error.message || "Unknown error",
    };
  }
}

export async function notifySearchEnginesOfUpdate(blog) {
  const target = getLogUrl(blog);
  console.log(`[SearchIndexing] Update submission started for ${target}`);

  const [google, bing] = await Promise.all([
    safelyRun("Google Indexing API update", () =>
      publishBlogIndexNotification(blog, "URL_UPDATED")
    ),
    safelyRun("Bing IndexNow update", () => publishBlogToBing(blog)),
  ]);

  console.log(`[SearchIndexing] Update submission finished for ${target}`, { google, bing });
  return { google, bing };
}

export async function notifySearchEnginesOfDelete(blog) {
  const target = getLogUrl(blog);
  console.log(`[SearchIndexing] Delete submission started for ${target}`);

  const [google, bing] = await Promise.all([
    safelyRun("Google Indexing API delete", () =>
      publishBlogIndexNotification(blog, "URL_DELETED")
    ),
    safelyRun("Bing IndexNow delete", () => publishBlogToBing(blog)),
  ]);

  console.log(`[SearchIndexing] Delete submission finished for ${target}`, { google, bing });
  return { google, bing };
}
