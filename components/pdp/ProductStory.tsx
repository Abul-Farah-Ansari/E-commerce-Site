/* eslint-disable @next/next/no-img-element -- Cloudinary resizes via URL transforms */

import Link from "next/link";

import { getCloudinaryImageUrl, getCloudinarySrcSet } from "@/lib/cloudinary";
import { formatPrice, getDiscountPercent } from "@/lib/pricing";
import type { ProductHighlight } from "@/lib/productContent";

function pick(images: string[], index: number | undefined): { src: string; index: number } | null {
  if (images.length === 0) return null;
  const safe = typeof index === "number" && images[index] ? index : -1;
  return safe >= 0 ? { src: images[safe], index: safe } : null;
}

/* =========================================================
   IN THE DETAILS
========================================================= */

export function DetailsBand({
  name,
  images,
  highlights,
  detailImageIndex,
}: {
  name: string;
  images: string[];
  highlights?: ProductHighlight[];
  detailImageIndex?: number;
}) {
  if (!highlights || highlights.length === 0) return null;

  /* Default to the second image (usually a closer shot) when none is chosen. */
  const main = pick(images, detailImageIndex ?? 1) || pick(images, 0);
  const second = main ? pick(images, (main.index + 1) % images.length) : null;
  const extra = second && second.index !== main?.index ? second : null;

  return (
    <section className="pdp-band" aria-labelledby="pdp-details-title">
      <div className="pdp-shell pdp-details">
        <div className="pdp-details-text">
          <h2 id="pdp-details-title" className="pdp-section-title">
            In the <em>details</em>
          </h2>

          <ul className="pdp-highlights">
            {highlights.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                {item.text ? <p>{item.text}</p> : null}
              </li>
            ))}
          </ul>
        </div>

        {main ? (
          <div className={`pdp-details-media${extra ? " has-two" : ""}`}>
            <figure>
              <img
                src={getCloudinaryImageUrl(main.src, 900)}
                srcSet={getCloudinarySrcSet(main.src, [500, 900, 1200])}
                sizes="(max-width: 1023px) 92vw, 30vw"
                alt={`${name}, detail`}
                loading="lazy"
                decoding="async"
              />
            </figure>
            {extra ? (
              <figure className="pdp-details-extra">
                <img
                  src={getCloudinaryImageUrl(extra.src, 900)}
                  srcSet={getCloudinarySrcSet(extra.src, [500, 900, 1200])}
                  sizes="30vw"
                  alt={`${name}, another view`}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* =========================================================
   HOW TO WEAR IT
========================================================= */

export function HowToWear({
  name,
  images,
  stylingNote,
  occasions,
  stylingImageIndex,
}: {
  name: string;
  images: string[];
  stylingNote?: string;
  occasions?: string[];
  stylingImageIndex?: number;
}) {
  if (!stylingNote) return null;

  const image =
    pick(images, stylingImageIndex) ||
    pick(images, images.length > 2 ? images.length - 2 : images.length - 1);

  return (
    <section className="pdp-wear" aria-labelledby="pdp-wear-title">
      <div className={`pdp-shell pdp-wear-grid${image ? "" : " no-image"}`}>
        {image ? (
          <figure className="pdp-wear-media">
            <img
              src={getCloudinaryImageUrl(image.src, 900)}
              srcSet={getCloudinarySrcSet(image.src, [500, 900, 1200])}
              sizes="(max-width: 1023px) 92vw, 36vw"
              alt={`${name}, styled`}
              loading="lazy"
              decoding="async"
            />
          </figure>
        ) : null}

        <div className="pdp-wear-text">
          <h2 id="pdp-wear-title" className="pdp-section-title">
            How to <em>wear it</em>
          </h2>
          <p className="pdp-wear-note">{stylingNote}</p>

          {occasions && occasions.length > 0 ? (
            <>
              <p className="pdp-wear-label">Made for</p>
              <ul className="pdp-tags">
                {occasions.map((occasion) => (
                  <li key={occasion}>{occasion}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   REVIEWS (empty state; no reviews backend yet)
========================================================= */

export function Reviews({ name }: { name: string }) {
  return (
    <section className="pdp-reviews" aria-labelledby="pdp-reviews-title">
      <div className="pdp-shell pdp-reviews-grid">
        <div>
          <h2 id="pdp-reviews-title" className="pdp-section-title">
            Reviews
          </h2>
          <p className="pdp-reviews-intro">
            Honest notes on fit, fabric and feel from people who own the piece.
          </p>
        </div>

        <div className="pdp-reviews-empty">
          <div>
            <h3>No reviews for {name} yet</h3>
            <p>Bought it? Tell others how it fits and how it feels to wear.</p>
          </div>
          <Link href="/contact" className="pdp-dark-button">
            Write a review
          </Link>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   YOU MAY ALSO LIKE
========================================================= */

export type RelatedCard = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  image: string;
};

export function RelatedProducts({
  products,
  viewAllHref,
}: {
  products: RelatedCard[];
  viewAllHref: string;
}) {
  if (products.length === 0) return null;

  return (
    <section className="pdp-related" aria-labelledby="pdp-related-title">
      <div className="pdp-shell">
        <div className="pdp-related-head">
          <h2 id="pdp-related-title" className="pdp-section-title">
            You may also <em>like</em>
          </h2>
          <Link href={viewAllHref} className="pdp-text-link pdp-related-all">
            View all pieces
          </Link>
        </div>

        <ul className="pdp-related-grid">
          {products.map((item) => {
            const discount = getDiscountPercent(item.price, item.compareAtPrice);

            return (
              <li key={item._id}>
                <Link href={`/products/${item.slug}`} className="pdp-card">
                  <span className="pdp-card-media">
                    {discount > 0 ? <span className="pdp-card-badge">-{discount}%</span> : null}
                    {item.image ? (
                      <img
                        src={getCloudinaryImageUrl(item.image, 600)}
                        srcSet={getCloudinarySrcSet(item.image, [400, 600, 800])}
                        sizes="(max-width: 1023px) 46vw, 22vw"
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                  </span>
                  <span className="pdp-card-name">{item.name}</span>
                  <span className="pdp-card-price">
                    <strong>{formatPrice(item.price)}</strong>
                    {discount > 0 && item.compareAtPrice ? (
                      <s>
                        <span className="sr-only">Was </span>
                        {formatPrice(item.compareAtPrice)}
                      </s>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <Link href={viewAllHref} className="pdp-outline-button pdp-related-all-mobile">
          View all pieces
        </Link>
      </div>
    </section>
  );
}
