export const RSS_SOURCE_DEFINITIONS = [
  {
    key: "ndtv-top-stories",
    label: "NDTV Top Stories",
    url: "https://feeds.feedburner.com/ndtvnews-top-stories",
    categoryMode: "auto",
    categoryName: null,
  },
  {
    key: "ndtv-sports-cricket",
    label: "NDTV Sports Cricket",
    url: "https://feeds.feedburner.com/ndtvsports-cricket",
    categoryMode: "fixed",
    categoryName: "Sports",
  },
  {
    key: "ndtv-profit-latest",
    label: "NDTV Profit Latest",
    url: "https://feeds.feedburner.com/ndtvprofit-latest",
    categoryMode: "fixed",
    categoryName: "Business",
  },
  {
    key: "ndtv-movies-latest",
    label: "NDTV Movies Latest",
    url: "https://feeds.feedburner.com/ndtvmovies-latest",
    categoryMode: "fixed",
    categoryName: "Entertainment",
  },
];

export function getAllRssSources() {
  return RSS_SOURCE_DEFINITIONS.map((source) => ({ ...source }));
}

export function getRssSourceByKey(sourceKey) {
  return RSS_SOURCE_DEFINITIONS.find((source) => source.key === sourceKey) || null;
}

