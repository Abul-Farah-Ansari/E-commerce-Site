"use client";

/* eslint-disable @next/next/no-img-element -- Cloudinary resizes via URL transforms */

import Link from "next/link";
import { useState } from "react";

import "./home-sections.css";

import { getCloudinaryImageUrl, getCloudinarySrcSet } from "@/lib/cloudinary";
import { LOOK_CLOSER } from "@/lib/homeSections";
import {
  productImage,
  shortProductName,
  type HomeSectionsData,
} from "@/lib/homeTypes";
import { formatPrice } from "@/lib/pricing";

export default function LookCloser({ data }: { data: HomeSectionsData }) {
  const details = LOOK_CLOSER.details
    .map((detail) => ({ detail, product: data.bySlug[detail.slug] }))
    .filter((entry) => entry.product && entry.product.images.length > 0);

  const [activeIndex, setActiveIndex] = useState(0);

  if (details.length === 0) {
    return null;
  }

  const active = details[Math.min(activeIndex, details.length - 1)];
  const activeImage = productImage(active.product, active.detail.imageIndex);
  const activeName = shortProductName(active.product.name);

  return (
    <section className="hs hs-dark" aria-labelledby="look-closer-title">
      <div className="hs-inner hs-closer">
        <div className="hs-closer-head">
          <h2 id="look-closer-title" className="hs-title">
            Look <em>closer</em>
          </h2>
          <p className="hs-intro">{LOOK_CLOSER.intro}</p>
        </div>

        <ul className="hs-closer-list" aria-label="Details">
          {details.map(({ detail, product }, index) => {
            const selected = index === activeIndex;

            return (
              <li key={detail.slug}>
                <button
                  type="button"
                  className="hs-closer-option"
                  aria-pressed={selected}
                  aria-controls="look-closer-figure"
                  onClick={() => setActiveIndex(index)}
                >
                  <span className="hs-closer-thumb">
                    <img
                      src={getCloudinaryImageUrl(productImage(product, detail.imageIndex), 120)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span>
                    <span className="hs-closer-title">{detail.title}</span>
                    <span className="hs-closer-meta">
                      {shortProductName(product.name)} · {formatPrice(product.price)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <figure id="look-closer-figure" className="hs-closer-figure" aria-live="polite">
          <div className="hs-closer-image">
            <img
              key={activeImage}
              src={getCloudinaryImageUrl(activeImage, 1000)}
              srcSet={getCloudinarySrcSet(activeImage, [600, 1000, 1400])}
              sizes="(max-width: 1023px) 92vw, 46vw"
              alt={`${active.detail.title} on ${active.product.name}`}
              loading="lazy"
              decoding="async"
            />
          </div>

          <figcaption className="hs-closer-caption">
            <p>{active.detail.caption}</p>
            <Link href={`/products/${active.product.slug}`} className="hs-closer-link">
              View <span>{activeName}</span>
            </Link>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
