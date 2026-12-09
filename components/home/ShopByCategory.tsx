"use client";

/* eslint-disable @next/next/no-img-element -- Cloudinary resizes via URL transforms */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";

import "./home-sections.css";

import { getCloudinaryImageUrl, getCloudinarySrcSet } from "@/lib/cloudinary";
import { SHOP_BY_CATEGORY, type CategoryCard } from "@/lib/homeSections";
import { productImage, type HomeProduct, type HomeSectionsData } from "@/lib/homeTypes";

const AUTOPLAY_MS = 3500;
const PAUSE_AFTER_TOUCH_MS = 6000;
const PHONE_QUERY = "(max-width: 639px)";

function resolveProduct(card: CategoryCard, data: HomeSectionsData): HomeProduct | undefined {
  return (
    (card.productSlug ? data.bySlug[card.productSlug] : undefined) ||
    (card.fallbackFlag ? data.byFlag[card.fallbackFlag] : undefined) ||
    data.byFlag.any
  );
}

/* Index of the card closest to the start of the scroll area. */
function nearestIndex(track: HTMLElement): number {
  const items = Array.from(track.children) as HTMLElement[];
  if (items.length === 0) return 0;

  /* At the far end the last card may not reach its snap point. */
  if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) {
    return items.length - 1;
  }

  const origin = items[0].offsetLeft;
  let nearest = 0;
  let best = Number.POSITIVE_INFINITY;

  items.forEach((item, index) => {
    const distance = Math.abs(item.offsetLeft - origin - track.scrollLeft);
    if (distance < best) {
      best = distance;
      nearest = index;
    }
  });

  return nearest;
}

export default function ShopByCategory({ data }: { data: HomeSectionsData }) {
  const cards: CategoryCard[] = SHOP_BY_CATEGORY.cards;
  const trackRef = useRef<HTMLUListElement | null>(null);
  const pausedUntil = useRef(0);
  const [active, setActive] = useState(0);

  /* Track which card is in view (phone carousel). */
  const handleScroll = () => {
    if (trackRef.current) setActive(nearestIndex(trackRef.current));
  };

  /* Auto-advance on phones only, never with reduced motion. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const phone = window.matchMedia(PHONE_QUERY);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.4 }
    );
    observer.observe(track);

    const pause = () => {
      pausedUntil.current = Date.now() + PAUSE_AFTER_TOUCH_MS;
    };

    track.addEventListener("touchstart", pause, { passive: true });
    track.addEventListener("pointerdown", pause);
    track.addEventListener("wheel", pause, { passive: true });
    track.addEventListener("keydown", pause);
    track.addEventListener("focusin", pause);

    const timer = window.setInterval(() => {
      if (!phone.matches || reduced.matches || !visible || document.hidden) return;
      if (Date.now() < pausedUntil.current) return;

      const items = Array.from(track.children) as HTMLElement[];
      if (items.length < 2) return;

      const current = nearestIndex(track);
      const next = current >= items.length - 1 ? 0 : current + 1;

      track.scrollTo({
        left: items[next].offsetLeft - items[0].offsetLeft,
        behavior: "smooth",
      });
    }, AUTOPLAY_MS);

    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      track.removeEventListener("touchstart", pause);
      track.removeEventListener("pointerdown", pause);
      track.removeEventListener("wheel", pause);
      track.removeEventListener("keydown", pause);
      track.removeEventListener("focusin", pause);
    };
  }, []);

  return (
    <section className="hs" aria-labelledby="shop-by-category-title">
      <div className="hs-inner">
        <div className="hs-head">
          <h2 id="shop-by-category-title" className="hs-title">
            Shop by <em>category</em>
          </h2>
          <p className="hs-intro">{SHOP_BY_CATEGORY.intro}</p>
        </div>

        <ul ref={trackRef} className="hs-cat-track" onScroll={handleScroll}>
          {cards.map((card) => {
            const product = resolveProduct(card, data);
            const src = productImage(product, card.imageIndex);

            return (
              <li key={card.title} className="hs-cat-item">
                <Link href={card.href} className="hs-cat-card">
                  <div className="hs-cat-arch">
                    <div className="hs-cat-media">
                      {src ? (
                        <img
                          src={getCloudinaryImageUrl(src, 600)}
                          srcSet={getCloudinarySrcSet(src, [400, 600, 800])}
                          sizes="(max-width: 639px) 268px, (max-width: 1023px) 45vw, 22vw"
                          alt={product ? `${product.name}, ${card.title}` : card.title}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : null}
                    </div>
                  </div>

                  <div className="hs-cat-meta">
                    <span>
                      <span className="hs-cat-name">{card.title}</span>
                      <span className="hs-cat-line">{card.line}</span>
                    </span>
                    <span className="hs-arrow" aria-hidden="true">
                      <Icon icon="solar:arrow-right-linear" width={18} height={18} />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hs-progress" aria-hidden="true">
          {cards.map((card, index) => (
            <span key={card.title} data-active={index === active} />
          ))}
        </div>
      </div>
    </section>
  );
}
