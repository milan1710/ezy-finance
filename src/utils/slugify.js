export function slugify(text) {
  if (!text) return '';
  
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start
    .replace(/-+$/, '');            // Trim - from end
}

export function generateBlogUrl(categorySlug, blogSlug) {
  return `/blog/${categorySlug}/${blogSlug}`;
}

export function generateNewsUrl(blogSlug) {
  return `/news/${blogSlug}`;
}

export function generateCategoryUrl(categorySlug) {
  return `/category/${categorySlug}`;
}

export function getCategorySlug(category) {
  if (!category) return "general";
  if (typeof category === "string") return slugify(category) || "general";
  return category.slug || slugify(category.name || "") || "general";
}

export function getCategoryName(category) {
  if (!category) return "Uncategorized";
  if (typeof category === "string") return category;
  return category.name || "Uncategorized";
}

export function generateBlogUrlFromBlog(blog) {
  if (blog?.contentType === "blog") {
    return generateBlogUrl(getCategorySlug(blog?.category), blog?.slug || "");
  }

  return generateNewsUrl(blog?.slug || "");
}
