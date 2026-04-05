import Category from "@/models/Category";
import { slugify } from "@/utils/slugify";

export const FIXED_CATEGORY_DEFINITIONS = [
  { name: "Stock Market", slug: "stock-market" },
  { name: "IPO", slug: "ipo" },
  { name: "Crypto", slug: "crypto" },
  { name: "Business", slug: "business" },
  { name: "Banking & Finance", slug: "banking-finance" },
];

const ALIAS_TO_CATEGORY_SLUG = new Map([
  ["stock market", "stock-market"],
  ["stock-market", "stock-market"],
  ["share market", "stock-market"],
  ["market", "stock-market"],
  ["ipo", "ipo"],
  ["initial public offering", "ipo"],
  ["crypto", "crypto"],
  ["cryptocurrency", "crypto"],
  ["business", "business"],
  ["banking finance", "banking-finance"],
  ["banking & finance", "banking-finance"],
  ["banking-and-finance", "banking-finance"],
  ["banking", "banking-finance"],
  ["finance", "banking-finance"],
]);

export function getFixedCategoryBySlug(slug = "") {
  return FIXED_CATEGORY_DEFINITIONS.find((category) => category.slug === slug) || null;
}

export function getFixedCategoryByName(name = "") {
  const normalized = slugify(name).replace(/-+/g, " ").trim();
  const mappedSlug = ALIAS_TO_CATEGORY_SLUG.get(normalized) || slugify(name);
  return getFixedCategoryBySlug(mappedSlug) || FIXED_CATEGORY_DEFINITIONS[3];
}

export function normalizeCategoryName(name = "") {
  return getFixedCategoryByName(name)?.name || FIXED_CATEGORY_DEFINITIONS[3].name;
}

export async function findOrCreateFixedCategory(name = "") {
  const fixedCategory = getFixedCategoryByName(name);

  let category = await Category.findOne({
    $or: [{ slug: fixedCategory.slug }, { name: fixedCategory.name }],
  });

  if (!category) {
    category = await Category.create({
      name: fixedCategory.name,
      slug: fixedCategory.slug,
      thumbnail: "/thumbnail/category.png",
    });
  } else {
    const shouldUpdate = category.name !== fixedCategory.name || category.slug !== fixedCategory.slug;

    if (shouldUpdate) {
      category.name = fixedCategory.name;
      category.slug = fixedCategory.slug;
      await category.save();
    }
  }

  return category;
}
