import type { Product as CartProduct } from "@/components/CartContext";
import { getDiscountPercent } from "@/lib/pricing";

type CartSource = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  category?: { _id: string; name: string; slug: string } | null;
  price: number;
  compareAtPrice?: number | null;
  images: string[];
  sizes?: string[];
  colors?: string[];
  sku?: string;
  stock?: number;
  lowStockThreshold?: number;
  status?: "active" | "draft" | "out_of_stock";
  featured?: boolean;
  newArrival?: boolean;
};

/**
 * Maps a storefront product to the shape the cart stores.
 * Matches the mapping the product page has always used.
 */
export function toCartProduct(product: CartSource): CartProduct {
  const discount = getDiscountPercent(product.price, product.compareAtPrice);

  return {
    ...product,
    id: product._id,
    image: product.images?.[0] || "",
    oldPrice: product.compareAtPrice || undefined,
    discount: discount || undefined,
    category: product.category?.name || "Uncategorized",
  } as CartProduct;
}
