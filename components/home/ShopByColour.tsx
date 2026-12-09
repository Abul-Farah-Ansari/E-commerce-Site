/* eslint-disable @next/next/no-img-element -- Cloudinary resizes via URL transforms */

import Link from "next/link";
import { Icon } from "@iconify/react";

import "./home-sections.css";

import { getCloudinaryImageUrl, getCloudinarySrcSet } from "@/lib/cloudinary";
import { COLOUR_STORIES, colourStoryHref } from "@/lib/colourStories";
import { SHOP_BY_COLOUR_INTRO } from "@/lib/homeSections";
import {
  productImage,
  shortProductName,
  type HomeSectionsData,
} from "@/lib/homeTypes";

export default function ShopByColour({ data }: { data: HomeSectionsData }) {
  const stories = COLOUR_STORIES.map((story) => {
    const products = story.slugs
      .map((slug) => data.bySlug[slug])
      .filter((product) => Boolean(product));
    const imageProduct =
      (story.imageSlug ? data.bySlug[story.imageSlug] : undefined) || products[0];

    return {
      story,
      products,
      image: productImage(imageProduct, story.imageIndex),
      imageAlt: imageProduct ? `${imageProduct.name} in ${story.name}` : story.name,
    };
  }).filter((entry) => entry.products.length > 0);

  if (stories.length === 0) {
    return null;
  }

  return (
    <section className="hs" aria-labelledby="shop-by-colour-title">
      <div className="hs-inner">
        <div className="hs-head">
          <h2 id="shop-by-colour-title" className="hs-title">
            Shop by <em>colour</em>
          </h2>
          <p className="hs-intro">{SHOP_BY_COLOUR_INTRO}</p>
        </div>

        <ul className="hs-colour-grid">
          {stories.map(({ story, products, image, imageAlt }, index) => {
            const feature = index === 0;
            const count = `${products.length} ${products.length === 1 ? "piece" : "pieces"}`;

            return (
              <li
                key={story.name}
                className={`hs-colour-item${feature ? " is-feature" : ""}`}
              >
                <Link href={colourStoryHref(story)} className="hs-colour-tile">
                  <span className="hs-colour-media">
                    {image ? (
                      <img
                        src={getCloudinaryImageUrl(image, feature ? 900 : 600)}
                        srcSet={getCloudinarySrcSet(image, feature ? [600, 900, 1200] : [400, 600, 800])}
                        sizes={
                          feature
                            ? "(max-width: 639px) 268px, (max-width: 1023px) 92vw, 36vw"
                            : "(max-width: 639px) 268px, (max-width: 1023px) 46vw, 26vw"
                        }
                        alt={imageAlt}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                  </span>

                  <span className="hs-colour-body">
                    <span>
                      <span className="hs-swatches" aria-hidden="true">
                        {story.swatches.map((colour) => (
                          <span key={colour} style={{ backgroundColor: colour }} />
                        ))}
                      </span>
                      <span className="hs-colour-name">{story.name}</span>
                      <span className="hs-colour-count">
                        {count}
                        {feature ? (
                          <span className="hs-colour-names">
                            {" · "}
                            {products.map((product) => shortProductName(product.name)).join(", ")}
                          </span>
                        ) : null}
                      </span>
                    </span>

                    <span className="hs-arrow" aria-hidden="true">
                      <Icon icon="solar:arrow-right-linear" width={18} height={18} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
