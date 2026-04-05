export const NEWS_CONTENT_TYPE = "news";
export const BLOG_CONTENT_TYPE = "blog";

export function getNewsFilter(extra = {}) {
  const baseFilter = {
    $or: [
      { contentType: NEWS_CONTENT_TYPE },
      { contentType: { $exists: false } },
      { contentType: null },
    ],
  };

  if (!extra || Object.keys(extra).length === 0) {
    return baseFilter;
  }

  return {
    $and: [extra, baseFilter],
  };
}

export function getBlogFilter(extra = {}) {
  if (!extra || Object.keys(extra).length === 0) {
    return { contentType: BLOG_CONTENT_TYPE };
  }

  return {
    ...extra,
    contentType: BLOG_CONTENT_TYPE,
  };
}

export function getContentType(post) {
  return post?.contentType === BLOG_CONTENT_TYPE ? BLOG_CONTENT_TYPE : NEWS_CONTENT_TYPE;
}

export function isBlogPost(post) {
  return getContentType(post) === BLOG_CONTENT_TYPE;
}
