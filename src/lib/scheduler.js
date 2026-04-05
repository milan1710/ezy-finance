import cron from "node-cron";
import { CRON_SCHEDULE } from "@/lib/config";
import { runAutoPublishWithRetry } from "@/lib/auto-news-service";

const SCHEDULER_FLAG = "__EZY_NEWS_SCHEDULER_STARTED__";
function isServerProcess() {
  return process.env.NEXT_RUNTIME === "nodejs" || !process.env.NEXT_RUNTIME;
}

async function executeScheduledJob() {
  const startedAt = new Date().toISOString();

  try {
    console.log(`[AutoPublish] Cron started at ${startedAt}`);
    const result = await runAutoPublishWithRetry({ retries: 3, debug: true, autoRotate: true });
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
