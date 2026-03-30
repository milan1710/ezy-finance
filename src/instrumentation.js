export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  const { startAutoNewsScheduler } = await import("@/lib/scheduler");
  startAutoNewsScheduler();
}
