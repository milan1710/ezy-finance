import mongoose from "mongoose";
import { getDefaultAdSettings } from "@/lib/ad-settings";

const placementToggleSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const defaultSettings = getDefaultAdSettings();

const AdSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      required: true,
      unique: true,
      default: "primary",
    },
    globalAdsEnabled: {
      type: Boolean,
      default: defaultSettings.globalAdsEnabled,
    },
    socialBar: {
      type: Boolean,
      default: defaultSettings.socialBar,
    },
    smartlink: {
      type: Boolean,
      default: defaultSettings.smartlink,
    },
    placements: {
      desktopHeader728x90: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.desktopHeader728x90,
      },
      homepageInline300x250: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.homepageInline300x250,
      },
      homepageSidebar160x600: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.homepageSidebar160x600,
      },
      homepageMid468x60: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.homepageMid468x60,
      },
      articleHero468x60: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.articleHero468x60,
      },
      articleInline300x250: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.articleInline300x250,
      },
      articleRelated300x250: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.articleRelated300x250,
      },
      articleRail160x300: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.articleRail160x300,
      },
      articleFooter468x60: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.articleFooter468x60,
      },
      mobileSticky320x50: {
        type: placementToggleSchema,
        default: () => defaultSettings.placements.mobileSticky320x50,
      },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.AdSettings ||
  mongoose.model("AdSettings", AdSettingsSchema);
