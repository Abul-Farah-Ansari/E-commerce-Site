import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import "@/models/Category";
import { COLOUR_STORIES } from "@/lib/colourStories";
import {
  LOOK_CLOSER,
  SHOP_BY_CATEGORY,
  SHOP_THE_LOOK,
} from "@/lib/homeSections";
import type { HomeProduct, HomeSectionsData } from "@/lib/homeTypes";

export type { HomeProduct, HomeSectionsData };

type LeanProduct = Record<string, unknown> & {
  _id: unknown;
  category?: { _id: unknown; name?: string; slug?: string } | null;
};

function serialise(product: LeanProduct): HomeProduct {
  const category = product.category;

  return {
    _id: String(product._id),
    name: String(product.name || ""),
    slug: String(product.slug || ""),
    description: String(product.description || ""),
    category:
      category && typeof category === "object" && "_id" in category
        ? {
            _id: String(category._id),
            name: String(category.name || ""),
            slug: String(category.slug || ""),
          }
        : null,
    price: Number(product.price || 0),
    compareAtPrice:
      product.compareAtPrice != null ? Number(product.compareAtPrice) : null,
    images: Array.isArray(product.images) ? product.images.map(String) : [],
    sizes: Array.isArray(product.sizes) ? product.sizes.map(String) : [],
    colors: Array.isArray(product.colors) ? product.colors.map(String) : [],
    sku: String(product.sku || ""),
    stock: Number(product.stock || 0),
    lowStockThreshold: Number(product.lowStockThreshold || 0),
    status: (product.status as HomeProduct["status"]) || "active",
    featured: Boolean(product.featured),
    newArrival: Boolean(product.newArrival),
    sale: Boolean(product.sale),
  };
}

const PRODUCT_FIELDS =
  "name slug description category price compareAtPrice images sizes colors sku stock lowStockThreshold status featured newArrival sale";

/** Collects every slug the homepage configs refer to. */
function referencedSlugs(): string[] {
  const slugs = new Set<string>();

  for (const card of SHOP_BY_CATEGORY.cards) {
    if ("productSlug" in card && card.productSlug) slugs.add(card.productSlug);
  }

  for (const story of COLOUR_STORIES) {
    story.slugs.forEach((slug) => slugs.add(slug));
    if (story.imageSlug) slugs.add(story.imageSlug);
  }

  LOOK_CLOSER.details.forEach((detail) => slugs.add(detail.slug));
  slugs.add(SHOP_THE_LOOK.slug);

  return [...slugs];
}

export async function getHomeSectionsData(): Promise<HomeSectionsData> {
  const empty: HomeSectionsData = { bySlug: {}, byFlag: {} };

  try {
    await connectDB();

    const [referenced, recent] = await Promise.all([
      Product.find({ slug: { $in: referencedSlugs() }, status: "active" })
        .select(PRODUCT_FIELDS)
        .populate({ path: "category", select: "name slug" })
        .lean(),
      /* A small recent pool is enough to find one product per flag. */
      Product.find({ status: "active", "images.0": { $exists: true } })
        .select(PRODUCT_FIELDS)
        .populate({ path: "category", select: "name slug" })
        .sort({ createdAt: -1 })
        .limit(60)
        .lean(),
    ]);

    const bySlug: Record<string, HomeProduct> = {};

    for (const product of referenced as unknown as LeanProduct[]) {
      const data = serialise(product);
      bySlug[data.slug] = data;
    }

    const pool = (recent as unknown as LeanProduct[]).map(serialise);

    return {
      bySlug,
      byFlag: {
        any: pool[0],
        newArrival: pool.find((product) => product.newArrival),
        featured: pool.find((product) => product.featured),
        sale: pool.find((product) => product.sale),
      },
    };
  } catch (error) {
    console.error("Homepage sections data loading failed:", error);
    return empty;
  }
}
