import slugify from "slugify";
import dbConnect from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import AutoNewsState from "@/models/AutoNewsState";
import { fetchNdtvNews } from "@/lib/rss";
import { generateHinglishArticle } from "@/lib/ai";
import { detectCategory, sortNewsByPriority, scoreNewsPriority } from "@/lib/category";
import { SITE_URL } from "@/lib/config";
import { getAllRssSources, getRssSourceByKey } from "@/lib/rss-sources";

const JOB_LOCK_FLAG = "__EZY_NEWS_AUTO_PUBLISH_RUNNING__";
const AUTO_NEWS_ROTATION_KEY = "rss-rotation";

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

function isSportsHeadline(title = "", content = "") {
  const text = `${title} ${content}`.toLowerCase();
  const sportsKeywords = [
    "ipl",
    "cricket",
    "bcci",
    "t20",
    "odi",
    "test match",
    "champions trophy",
    "world cup",
    "mumbai indians",
    "royal challengers bengaluru",
    "rajasthan royals",
    "punjab kings",
    "chennai super kings",
    "kolkata knight riders",
    "sunrisers hyderabad",
    "lucknow super giants",
    "gujarat titans",
    "delhi capitals",
  ];

  return sportsKeywords.some((keyword) => text.includes(keyword));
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

async function getNextAutoRssSource() {
  const sources = getAllRssSources();
  const rotationState = await AutoNewsState.findOne({ key: AUTO_NEWS_ROTATION_KEY }).lean();
  const lastSourceIndex = sources.findIndex((source) => source.key === rotationState?.value);
  const nextSource = sources[(lastSourceIndex + 1 + sources.length) % sources.length];

  await AutoNewsState.findOneAndUpdate(
    { key: AUTO_NEWS_ROTATION_KEY },
    { value: nextSource.key },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  return nextSource;
}

function resolveCategoryName({ source, title, content }) {
  if (source?.key === "ndtv-profit-latest" && isSportsHeadline(title, content)) {
    return "Sports";
  }

  if (source?.categoryMode === "fixed" && source.categoryName) {
    return source.categoryName;
  }

  return detectCategory(title, content);
}

async function resolveRssSource({ sourceKey, autoRotate }) {
  if (sourceKey) {
    const source = getRssSourceByKey(sourceKey);

    if (!source) {
      throw new Error(`Invalid RSS source selected: ${sourceKey}`);
    }

    return source;
  }

  if (autoRotate) {
    return getNextAutoRssSource();
  }

  const fallbackSource = getAllRssSources()[0];

  if (!fallbackSource) {
    throw new Error("No RSS sources configured");
  }

  return fallbackSource;
}

export async function generateSingleNewsPost({ debug = true, sourceKey, autoRotate = false } = {}) {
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

  const selectedSource = await resolveRssSource({ sourceKey, autoRotate });

  if (debug) {
    console.log("[AutoPublish] Selected RSS source:", selectedSource);
  }

  const newsItems = sortNewsByPriority(await fetchNdtvNews(selectedSource.key));

  if (!Array.isArray(newsItems) || newsItems.length === 0) {
    throw new Error(`No news found for source ${selectedSource.label}`);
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
      category: resolveCategoryName({
        source: selectedSource,
        title: item.title,
        content: item.content,
      }),
      debug,
    });

    if (!aiResult?.title || !aiResult?.content) {
      throw new Error("Invalid AI result");
    }

    const finalTitle = aiResult.title || item.title || "Untitled News";
    const categoryName = resolveCategoryName({
      source: selectedSource,
      title: finalTitle,
      content: item.content || aiResult.content,
    });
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

    const baseSlug = slugify(finalTitle, {
      lower: true,
      strict: true,
      replacement: "-",
    });

    const blogData = {
      title: finalTitle,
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

      return {
        success: true,
        count: 1,
        source: {
          key: selectedSource.key,
          label: selectedSource.label,
          category: category.name,
        },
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
    source: {
      key: selectedSource.key,
      label: selectedSource.label,
      category:
        selectedSource.categoryMode === "fixed" ? selectedSource.categoryName : "Auto",
    },
    skippedDuplicates: skippedDuplicates.length,
    savedNews: [],
    message: "No new publishable news item found",
  };
}

export async function runAutoPublishWithRetry({ retries = 3, debug = true, sourceKey, autoRotate = false } = {}) {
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
        const result = await generateSingleNewsPost({ debug, sourceKey, autoRotate });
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
