import connectDB from "@/lib/mongodb";
import AdSettings from "@/models/AdSettings";
import { normalizeAdSettings } from "@/lib/ad-settings";

export async function getAdSettings() {
  try {
    await connectDB();

    const settings = await AdSettings.findOne({ singletonKey: "primary" })
      .lean()
      .exec();

    return normalizeAdSettings(settings || {});
  } catch (error) {
    console.error("Failed to load ad settings", error);
    return normalizeAdSettings();
  }
}

export async function upsertAdSettings(nextSettings) {
  await connectDB();

  const normalizedSettings = normalizeAdSettings(nextSettings);

  const settings = await AdSettings.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $set: {
        globalAdsEnabled: normalizedSettings.globalAdsEnabled,
        socialBar: normalizedSettings.socialBar,
        smartlink: normalizedSettings.smartlink,
        placements: normalizedSettings.placements,
      },
    },
    {
      returnDocument: "after",
      upsert: true,
      setDefaultsOnInsert: true,
    }
  )
    .lean()
    .exec();

  return normalizeAdSettings(settings);
}
