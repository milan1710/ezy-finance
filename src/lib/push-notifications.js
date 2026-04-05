import webpush from "web-push";
import connectDB from "@/lib/mongodb";
import PushSubscription from "@/models/PushSubscription";
import { DEFAULT_TITLE, SITE_URL, getVapidPrivateKey, getVapidPublicKey, getVapidSubject } from "@/lib/config";
import { generateBlogUrlFromBlog } from "@/utils/slugify";

let vapidConfigured = false;

function ensureWebPushConfigured() {
  if (vapidConfigured) {
    return true;
  }

  try {
    webpush.setVapidDetails(
      getVapidSubject(),
      getVapidPublicKey(),
      getVapidPrivateKey()
    );
    vapidConfigured = true;
    return true;
  } catch (error) {
    console.error("[Push] VAPID configuration missing:", error.message);
    return false;
  }
}

export function isPushEnabled() {
  return ensureWebPushConfigured();
}

export function getPushPublicKey() {
  return getVapidPublicKey();
}

export async function savePushSubscription(subscription, userAgent = "") {
  await connectDB();

  return PushSubscription.findOneAndUpdate(
    { endpoint: subscription.endpoint },
    {
      endpoint: subscription.endpoint,
      expirationTime: subscription.expirationTime ?? null,
      keys: subscription.keys,
      userAgent,
    },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    }
  );
}

export async function removePushSubscription(endpoint) {
  if (!endpoint) return;

  await connectDB();
  await PushSubscription.deleteOne({ endpoint });
}

function buildNotificationPayload(blog, action = "published") {
  const siteUrl = SITE_URL.replace(/\/$/, "");
  const articleUrl = `${siteUrl}${generateBlogUrlFromBlog(blog)}`;
  const actionLabel = action === "updated" ? "updated" : "published";

  return {
    title: blog.title || DEFAULT_TITLE,
    body: `Finance article ${actionLabel}. Tap to read the latest update.`,
    icon: "/favicon.svg",
    badge: "/favicon.svg",
    tag: `news-${blog._id || blog.slug || Date.now()}`,
    data: {
      url: articleUrl,
      slug: blog.slug,
      category: blog.category,
      action,
    },
  };
}

export async function sendBlogNotification(blog, action = "published") {
  if (!blog?.title || !blog?.slug || !blog?.category) {
    return { sent: 0, skipped: true, reason: "Missing blog fields" };
  }

  if (!ensureWebPushConfigured()) {
    return { sent: 0, skipped: true, reason: "Push not configured" };
  }

  await connectDB();
  const subscriptions = await PushSubscription.find({}).lean();

  if (!subscriptions.length) {
    return { sent: 0, skipped: true, reason: "No subscribers" };
  }

  const payload = JSON.stringify(buildNotificationPayload(blog, action));
  const staleEndpoints = [];
  let sent = 0;

  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(subscription, payload);
        sent += 1;
      } catch (error) {
        const statusCode = error?.statusCode;
        console.error("[Push] Failed to send notification:", statusCode || error?.message || error);

        if (statusCode === 404 || statusCode === 410) {
          staleEndpoints.push(subscription.endpoint);
        }
      }
    })
  );

  if (staleEndpoints.length) {
    await PushSubscription.deleteMany({ endpoint: { $in: staleEndpoints } });
  }

  return { sent, staleRemoved: staleEndpoints.length };
}
