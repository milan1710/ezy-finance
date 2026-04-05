import { revalidatePath } from "next/cache";

const INDEXING_PATHS = [
  "/",
  "/blog",
  "/feed.xml",
  "/sitemap.xml",
  "/page-sitemap.xml",
  "/news-sitemap.xml",
];

export function refreshIndexingSurfaces() {
  for (const path of INDEXING_PATHS) {
    revalidatePath(path);
  }
}

