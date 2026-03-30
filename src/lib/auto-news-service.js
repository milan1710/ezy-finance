import slugify from "slugify";
import dbConnect from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import { fetchNdtvNews } from "@/lib/rss";
import { generateHinglishArticle } from "@/lib/ai";
import { detectCategory, sortNewsByPriority, scoreNewsPriority } from "@/lib/category";
import { SITE_URL } from "@/lib/config";

const JOB_LOCK_FLAG = "__EZY_NEWS_AUTO_PUBLISH_RUNNING__";

function hasPolicyViolation(text = "") {
  const blockedPatterns = [
    /\bcasino\b/i,
    /\bgambling\b/i,
    /\bporn\b/i,
    /\badult\b/i,
    /\bbetting\b/i,
    /\bsex\b/i,
  ];

  return blockedPatterns.some((pattern) => pattern.test(text));
}

function hasLowQualityTone(text = "") {
  const bannedPhrases = [
    /bhai log/i,
    /masaledaar/i,
    /tapori/i,
    /shocking hai/i,
    /hungama/i,
  ];

  return bannedPhrases.some((pattern) => pattern.test(text));
}

function stripHtml(html = "") {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function ensureEditorialLinks(content, categoryName) {
  const categorySlug = slugify(categoryName, {
    lower: true,
    strict: true,
    replacement: "-",
  });

  const internalLinks = [
    `<a href="${SITE_URL}/">latest breaking news</a>`,
    `<a href="${SITE_URL}/category/${categorySlug}">${categoryName} news section</a>`,
    `<a href="${SITE_URL}/categories">all news categories</a>`,
  ];

  if ((content.match(new RegExp(SITE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length >= 2) {
    return content;
  }

  return content.replace(
    /<\/article>\s*$/i,
    `<section><h2>Related Coverage</h2><p>Yeh story aur context ke saath padhne ke liye ${internalLinks.join(", ")} dekh sakte hain.</p></section></article>`
  );
}

function isDuplicateSourceError(error) {
  return (
    error?.name === "MongoServerError" &&
    error?.code === 11000 &&
    typeof error?.message === "string" &&
    error.message.includes("source_1")
  );
}

async function getOrCreateCategory(categoryName) {
  let category = await Category.findOne({ name: categoryName });

  if (!category) {
    category = await Category.create({
      name: categoryName,
      slug: slugify(categoryName, {
        lower: true,
        strict: true,
        replacement: "-",
      }),
    });
  }

  return category;
}

async function pingGoogleSitemap() {
  const sitemapUrl = `${SITE_URL}/sitemap.xml`;

  try {
    const response = await fetch(
      `https://www.google.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`
    );

    console.log("[AutoPublish] Google sitemap ping status:", response.status);
  } catch (error) {
    console.error("[AutoPublish] Google sitemap ping failed:", error);
  }
}

export async function generateSingleNewsPost({ debug = true } = {}) {
  const startedAt = new Date();

  if (debug) {
    console.log("[AutoPublish] Started at", startedAt.toISOString());
    console.log("[AutoPublish] MongoDB URI:", process.env.MONGODB_URI ? "Configured" : "Missing");
  }

  const connection = await dbConnect();

  if (debug) {
    console.log("[AutoPublish] Database connected", {
      readyState: connection.connection.readyState,
      host: connection.connection.host,
      port: connection.connection.port,
      name: connection.connection.name,
    });
  }

  if (connection.connection.readyState !== 1) {
    throw new Error("MongoDB connection failed");
  }

  const newsItems = sortNewsByPriority(await fetchNdtvNews());

  if (!Array.isArray(newsItems) || newsItems.length === 0) {
    throw new Error("No news found");
  }

    if (debug) {
      console.log(`[AutoPublish] RSS items fetched: ${newsItems.length}`);
    }

  const skippedDuplicates = [];

  for (const item of newsItems) {
    if (debug) {
      console.log("[AutoPublish] Selected news:", item.title, "| priority:", scoreNewsPriority(item));
    }

    if (hasPolicyViolation(`${item.title} ${item.content || ""}`)) {
      console.log("[AutoPublish] Policy unsafe news skipped:", item.title);
      continue;
    }

    const existingBySource = item.link
      ? await Blog.findOne({ source: item.link }).select("_id title slug").lean()
      : null;

    if (existingBySource) {
      console.log("[AutoPublish] Duplicate skipped:", item.link);
      skippedDuplicates.push({
        source: item.link,
        title: existingBySource.title,
        slug: existingBySource.slug,
      });
      continue;
    }

    const image = item.image || "";
    console.log("[AutoPublish] FINAL IMAGE:", image);

    if (!image) {
      console.log("[AutoPublish] No image found, skipping:", item.title);
      continue;
    }

    const aiResult = await generateHinglishArticle(item.title, item.content, {
      sourceUrl: item.link,
      category: detectCategory(item.title, item.content),
      debug,
    });

    if (!aiResult?.title || !aiResult?.content) {
      throw new Error("Invalid AI result");
    }

    const categoryName = detectCategory(item.title || aiResult.title, item.content || aiResult.content);
    const category = await getOrCreateCategory(categoryName);
    const publishedAt = item.isoDate
      ? new Date(item.isoDate)
      : item.pubDate
        ? new Date(item.pubDate)
        : new Date();

    const editorialContent = ensureEditorialLinks(aiResult.content || "", category.name);
    const wordCount = stripHtml(editorialContent).split(/\s+/).filter(Boolean).length;

    if (wordCount < 800) {
      console.log("[AutoPublish] Content too short, skipping:", item.title);
      continue;
    }

    if (hasLowQualityTone(editorialContent)) {
      console.log("[AutoPublish] Low quality tone skipped:", item.title);
      continue;
    }

    const baseSlug = slugify(item.title || aiResult.title, {
      lower: true,
      strict: true,
      replacement: "-",
    });

    const blogData = {
      title: item.title || aiResult.title || "Untitled News",
      content: editorialContent,
      slug: baseSlug,
      category: category.name,
      thumbnail: image,
      image,
      source: item.link,
      publishedAt,
      author: "Milan Soni",
    };

    let uniqueSlug = blogData.slug;
    let counter = 1;

    while (await Blog.findOne({ slug: uniqueSlug })) {
      uniqueSlug = `${blogData.slug}-${counter++}`;
    }

    blogData.slug = uniqueSlug;

    const blogPost = new Blog(blogData);

    try {
      await blogPost.validate();
      const savedPost = await blogPost.save();
      console.log("[AutoPublish] Saved blog:", {
        title: savedPost.title,
        slug: savedPost.slug,
        publishedAt: savedPost.publishedAt,
      });

      await pingGoogleSitemap();

      return {
        success: true,
        count: 1,
        skippedDuplicates: skippedDuplicates.length,
        savedNews: [
          {
            slug: savedPost.slug,
            title: savedPost.title,
          },
        ],
      };
    } catch (error) {
      if (isDuplicateSourceError(error)) {
        console.log("[AutoPublish] Duplicate skipped during save:", blogData.source);
        skippedDuplicates.push({
          source: blogData.source,
          title: blogData.title,
          slug: blogData.slug,
        });
        continue;
      }

      console.error("[AutoPublish] Save error:", {
        name: error.name,
        code: error.code,
        message: error.message,
        validationErrors: error.errors,
      });
      console.error("[AutoPublish] Failed blog data:", JSON.stringify(blogData, null, 2));
      throw error;
    }
  }

  return {
    success: true,
    count: 0,
    skippedDuplicates: skippedDuplicates.length,
    savedNews: [],
    message: "No new publishable news item found",
  };
}

export async function runAutoPublishWithRetry({ retries = 3, debug = true } = {}) {
  if (globalThis[JOB_LOCK_FLAG]) {
    console.log("[AutoPublish] Skip run, job already active");
    return {
      success: false,
      skipped: true,
      message: "Auto publish job already running",
    };
  }

  globalThis[JOB_LOCK_FLAG] = true;

  let attemptsLeft = retries;
  let attempt = 1;
  let lastError = null;

  try {
    while (attemptsLeft > 0) {
      try {
        console.log(`[AutoPublish] Attempt ${attempt} of ${retries}`);
        const result = await generateSingleNewsPost({ debug });
        console.log("[AutoPublish] Attempt successful");
        return result;
      } catch (error) {
        lastError = error;
        attemptsLeft -= 1;
        console.error("[AutoPublish] Retry error:", error);

        if (attemptsLeft === 0) {
          break;
        }

        await new Promise((resolve) => setTimeout(resolve, 5000));
        attempt += 1;
      }
    }

    throw lastError || new Error("Auto publish failed after retries");
  } finally {
    globalThis[JOB_LOCK_FLAG] = false;
  }
}
