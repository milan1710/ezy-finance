export const ADSTERRA_BANNER_PLACEMENTS = [
  {
    id: "desktopHeader728x90",
    label: "Homepage Hero Bottom 728x90",
    description: "Homepage hero section ke turant niche centered leaderboard ad.",
    key: "2d8d7165daa907bde8ff19c24eacbbed",
    format: "iframe",
    width: 728,
    height: 90,
    defaultEnabled: true,
  },
  {
    id: "homepageInline300x250",
    label: "Homepage Inline 300x250",
    description: "Latest highlights ke baad primary feed me rectangle ad.",
    key: "d07f1fc26efd85fa96e444979509fc0b",
    format: "iframe",
    width: 300,
    height: 250,
    defaultEnabled: true,
  },
  {
    id: "homepageSidebar160x600",
    label: "Homepage Sidebar 160x600",
    description: "Desktop sidebar ke liye skyscraper unit.",
    key: "bdfc15c0711d19ff72aa6ada3c9e62bf",
    format: "iframe",
    width: 160,
    height: 600,
    defaultEnabled: true,
  },
  {
    id: "homepageMid468x60",
    label: "Homepage Mid Feed 468x60",
    description: "Latest news grid ke baad slim centered banner.",
    key: "802cd90eaf41f3e5ee2bd47615233902",
    format: "iframe",
    width: 468,
    height: 60,
    defaultEnabled: true,
  },
  {
    id: "articleHero468x60",
    label: "Article Hero 468x60",
    description: "Article hero image ke turant niche slim desktop banner.",
    key: "802cd90eaf41f3e5ee2bd47615233902",
    format: "iframe",
    width: 468,
    height: 60,
    defaultEnabled: true,
  },
  {
    id: "articleInline300x250",
    label: "Article Inline 300x250",
    description: "Article sections ke beech centered in-content rectangle.",
    key: "d07f1fc26efd85fa96e444979509fc0b",
    format: "iframe",
    width: 300,
    height: 250,
    defaultEnabled: true,
  },
  {
    id: "articleRelated300x250",
    label: "Article Related 300x250",
    description: "Related News se turant upar centered banner.",
    key: "d07f1fc26efd85fa96e444979509fc0b",
    format: "iframe",
    width: 300,
    height: 250,
    defaultEnabled: true,
  },
  {
    id: "articleRail160x300",
    label: "Article Rail 160x300",
    description: "Desktop article side rail me compact unit.",
    key: "a1a5d3ae8b865b11dab4d481a522cd1c",
    format: "iframe",
    width: 160,
    height: 300,
    defaultEnabled: true,
  },
  {
    id: "articleFooter468x60",
    label: "Article Footer 468x60",
    description: "Article ke end me slim desktop banner.",
    key: "802cd90eaf41f3e5ee2bd47615233902",
    format: "iframe",
    width: 468,
    height: 60,
    defaultEnabled: false,
  },
  {
    id: "mobileSticky320x50",
    label: "Mobile Sticky 320x50",
    description: "Mobile viewport ke bottom par sticky banner.",
    key: "2c07f628a44446973ffe8af4c5d91316",
    format: "iframe",
    width: 320,
    height: 50,
    defaultEnabled: true,
  },
];

export const ADSTERRA_EXTRAS = [
  {
    id: "socialBar",
    label: "Social Bar",
    description: "Aggressive overlay format. Default me off rakha gaya hai.",
    scriptSrc: "https://pl29025387.profitablecpmratenetwork.com/15/d6/d2/15d6d20a5d45aeab7f6f22458cef02c4.js",
    defaultEnabled: false,
  },
  {
    id: "smartlink",
    label: "Smartlink",
    description: "Sponsored CTA card ke through monetized outbound click.",
    href: "https://www.profitablecpmratenetwork.com/t4tm0zuc?key=d84acc7f283fc401cc2f21228db249bc",
    defaultEnabled: false,
  },
];

export const ADSTERRA_PLACEMENT_MAP = Object.fromEntries(
  ADSTERRA_BANNER_PLACEMENTS.map((placement) => [placement.id, placement])
);

export function getDefaultAdSettings() {
  const placements = Object.fromEntries(
    ADSTERRA_BANNER_PLACEMENTS.map((placement) => [
      placement.id,
      { enabled: placement.defaultEnabled },
    ])
  );

  const extras = Object.fromEntries(
    ADSTERRA_EXTRAS.map((item) => [item.id, item.defaultEnabled])
  );

  return {
    globalAdsEnabled: true,
    placements,
    ...extras,
  };
}

export function normalizeAdSettings(rawSettings = {}) {
  const defaults = getDefaultAdSettings();
  const normalizedPlacements = { ...defaults.placements };

  Object.keys(normalizedPlacements).forEach((placementId) => {
    normalizedPlacements[placementId] = {
      enabled:
        rawSettings?.placements?.[placementId]?.enabled ??
        defaults.placements[placementId].enabled,
    };
  });

  return {
    globalAdsEnabled:
      rawSettings?.globalAdsEnabled ?? defaults.globalAdsEnabled,
    socialBar: rawSettings?.socialBar ?? defaults.socialBar,
    smartlink: rawSettings?.smartlink ?? defaults.smartlink,
    placements: normalizedPlacements,
  };
}

export function isAdPlacementEnabled(settings, placementId) {
  return Boolean(
    settings?.globalAdsEnabled && settings?.placements?.[placementId]?.enabled
  );
}
