export function formatPrice(value: number): string {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

/** Whole-number discount percentage, or 0 when there is no real discount. */
export function getDiscountPercent(price: number, compareAtPrice?: number | null): number {
  const oldPrice = Number(compareAtPrice || 0);

  if (!oldPrice || oldPrice <= price || price <= 0) {
    return 0;
  }

  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
