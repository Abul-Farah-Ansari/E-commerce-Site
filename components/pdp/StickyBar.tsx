"use client";

import { formatPrice } from "@/lib/pricing";

type Props = {
  price: number;
  sizeLabel: string;
  disabled: boolean;
  sizeMissing: boolean;
  added: boolean;
  outOfStock: boolean;
  onAdd: () => void;
};

/* Phones only (hidden from 768px by CSS): price, size and Add to Cart. */
export default function StickyBar({ price, sizeLabel, disabled, sizeMissing, added, outOfStock, onAdd }: Props) {
  return (
    <div className="pdp-sticky" role="region" aria-label="Add to cart">
      <div className="pdp-sticky-info">
        <strong>{formatPrice(price)}</strong>
        <span>{sizeLabel}</span>
      </div>
      <button type="button" className="pdp-sticky-add" onClick={onAdd} disabled={disabled}>
        {outOfStock
          ? "Out of stock"
          : sizeMissing
            ? "Select a size"
            : added
              ? "Added"
              : "Add to cart"}
      </button>
    </div>
  );
}
