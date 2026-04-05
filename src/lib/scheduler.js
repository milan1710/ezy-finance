import cron from "node-cron";
import { CRON_SCHEDULE } from "@/lib/config";
import { runAutoPublishWithRetry } from "@/lib/auto-news-service";
import { DEFAULT_AUTO_PUBLISH_SOURCE_KEY } from "@/lib/rss-sources";

const SCHEDULER_FLAG = "__EZY_NEWS_SCHEDULER_STARTED__";
function isServerProcess() {
  return process.env.NEXT_RUNTIME === "nodejs" || !process.env.NEXT_RUNTIME;
}

async function executeScheduledJob() {
  const startedAt = new Date().toISOString();

  try {
    console.log(`[AutoPublish] Cron started at ${startedAt} using source "${DEFAULT_AUTO_PUBLISH_SOURCE_KEY}"`);
    const result = await runAutoPublishWithRetry({
      retries: 3,
      debug: true,
      sourceKey: DEFAULT_AUTO_PUBLISH_SOURCE_KEY,
      autoRotate: false,
    });
    console.log("[AutoPublish] Cron completed:", result);
  } catch (error) {
    console.error("[AutoPublish] Cron failed:", error);
  }
}

export function startAutoNewsScheduler() {
  if (!isServerProcess()) {
    return;
  }

  if (globalThis[SCHEDULER_FLAG]) {
    console.log("[AutoPublish] Scheduler already running");
    return;
  }

  const schedule = CRON_SCHEDULE || "0 * * * *";

  cron.schedule(schedule, async () => {
    await executeScheduledJob();
  });

  globalThis[SCHEDULER_FLAG] = true;
  console.log(`[AutoPublish] Scheduler started with schedule "${schedule}"`);
}
