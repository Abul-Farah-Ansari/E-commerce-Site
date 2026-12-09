"use client";

/* eslint-disable @next/next/no-img-element -- Cloudinary resizes via URL transforms */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import "./home-sections.css";

import { useCart } from "@/components/CartContext";
import WishlistButton from "@/components/WishlistButton";
import { toCartProduct } from "@/lib/cartProduct";
import { getCloudinaryImageUrl, getCloudinarySrcSet } from "@/lib/cloudinary";
import { SHOP_THE_LOOK } from "@/lib/homeSections";
import { productImage, type HomeSectionsData } from "@/lib/homeTypes";
import { formatPrice, getDiscountPercent } from "@/lib/pricing";
import { useLoginGate } from "@/lib/useLoginGate";

export default function ShopTheLook({ data }: { data: HomeSectionsData }) {
  const product = data.bySlug[SHOP_THE_LOOK.slug];
  const { addToCart } = useCart();
  const ensureLoggedIn = useLoginGate();

  const [activeSpot, setActiveSpot] = useState(0);
  const [size, setSize] = useState("");
  const [status, setStatus] = useState<"" | "added" | "need-size">("");
  const statusTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(statusTimer.current), []);

  if (!product || product.images.length === 0) {
    return null;
  }

  const image = productImage(product, SHOP_THE_LOOK.imageIndex);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0 || product.status === "out_of_stock";
  const needsSize = product.sizes.length > 0;

  const flash = (next: "added" | "need-size") => {
    setStatus(next);
    window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => setStatus(""), 2200);
  };

  const handleAdd = () => {
    if (outOfStock) return;

    if (needsSize && !size) {
      flash("need-size");
      return;
    }

    if (!ensureLoggedIn()) return;

    addToCart(toCartProduct(product), 1, size, product.colors[0] || "");
    flash("added");
  };

  return (
    <section className="hs hs-alt" aria-labelledby="shop-the-look-title">
      <div className="hs-inner">
        <div className="hs-head">
          <h2 id="shop-the-look-title" className="hs-title">
            Shop the <em>look</em>
          </h2>
          <p className="hs-intro">{SHOP_THE_LOOK.intro}</p>
        </div>

        <div className="hs-look">
          <div className="hs-look-photo">
            <img
              src={getCloudinaryImageUrl(image, 1000)}
              srcSet={getCloudinarySrcSet(image, [600, 1000, 1400])}
              sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 50vw"
              alt={`${product.name}, styled look`}
              loading="lazy"
              decoding="async"
            />

            {SHOP_THE_LOOK.hotspots.map((spot, index) => {
              const selected = index === activeSpot;

              return (
                <button
                  key={spot.label}
                  type="button"
                  className={`hs-spot${spot.x > 55 ? " is-label-left" : ""}`}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  aria-pressed={selected}
                  aria-label={spot.label}
                  aria-controls={`look-row-${index}`}
                  onClick={() => setActiveSpot(index)}
                >
                  <span className="hs-spot-dot" aria-hidden="true" />
                  {selected ? (
                    <span className="hs-spot-label" aria-hidden="true">
                      {spot.label}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="hs-look-panel">
            <h3 className="hs-look-name">{product.name}</h3>
            <p className="hs-look-brand">
              House of Orive{product.category?.name ? ` · ${product.category.name}` : ""}
            </p>

            <p className="hs-look-price">
              <span className="hs-look-now">{formatPrice(product.price)}</span>
              {discount > 0 && product.compareAtPrice ? (
                <>
                  <s>
                    <span className="sr-only">Was </span>
                    {formatPrice(product.compareAtPrice)}
                  </s>
                  <span className="hs-look-off">{discount}% off</span>
                </>
              ) : null}
            </p>

            <p className="hs-look-tagline">{SHOP_THE_LOOK.tagline}</p>

            <p className="hs-look-label">In this look</p>
            <ul className="hs-look-rows">
              {SHOP_THE_LOOK.hotspots.map((spot, index) => (
                <li key={spot.label} id={`look-row-${index}`}>
                  <button
                    type="button"
                    className="hs-look-row"
                    aria-pressed={index === activeSpot}
                    onClick={() => setActiveSpot(index)}
                  >
                    <span className="hs-look-radio" aria-hidden="true" />
                    <span>
                      <span className="hs-look-row-title">{spot.label}</span>
                      <span className="hs-look-row-line">{spot.line}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {needsSize ? (
              <fieldset className="hs-look-sizes">
                <legend className="hs-look-label">Size</legend>
                <div>
                  {product.sizes.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={size === option}
                      onClick={() => {
                        setSize(option);
                        setStatus("");
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            <div className="hs-look-actions">
              <button
                type="button"
                className="hs-look-add"
                onClick={handleAdd}
                disabled={outOfStock}
              >
                {outOfStock
                  ? "Out of stock"
                  : status === "added"
                    ? "Added to bag"
                    : `Add to bag · ${formatPrice(product.price)}`}
              </button>
              <WishlistButton productId={product._id} placement="inline" />
            </div>

            <p className="hs-look-status" role="status">
              {status === "need-size" ? "Please choose a size first." : ""}
            </p>

            <Link href={`/products/${product.slug}`} className="hs-look-details">
              View full details
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
