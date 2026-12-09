import type { ProductFlag } from "@/lib/homeSections";

/* Plain, serialisable product data for the homepage sections. */
export type HomeProduct = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: { _id: string; name: string; slug: string } | null;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  sizes: string[];
  colors: string[];
  sku: string;
  stock: number;
  lowStockThreshold: number;
  status: "active" | "draft" | "out_of_stock";
  featured: boolean;
  newArrival: boolean;
  sale: boolean;
};

export type HomeSectionsData = {
  /* Products keyed by slug. Missing or inactive slugs are simply absent. */
  bySlug: Record<string, HomeProduct>;
  /* First product for each flag, newest first, for category card fallbacks. */
  byFlag: Partial<Record<ProductFlag | "any", HomeProduct>>;
};

/** Safe image lookup: falls back to the first image when the index is missing. */
export function productImage(product: HomeProduct | undefined, index = 0): string {
  if (!product || product.images.length === 0) return "";
  return product.images[index] || product.images[0];
}

/** "Chandrika - Ivory with Indigo Print" becomes "Chandrika". */
export function shortProductName(name: string): string {
  return name.split(/\s+[-–|:]\s+|,\s+|\s+\(/)[0].trim() || name;
}
