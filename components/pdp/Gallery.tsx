"use client";

/* eslint-disable @next/next/no-img-element -- Cloudinary resizes via URL transforms */

import { useRef, useState } from "react";

import { getCloudinaryImageUrl, getCloudinarySrcSet } from "@/lib/cloudinary";

type Props = {
  name: string;
  images: string[];
  discount: number;
};

/*
  Desktop: every image in a two-column grid.
  Below 1024px: a swipeable strip with a discount badge and dots.
*/
export default function Gallery({ name, images, discount }: Props) {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="pdp-gallery">
        <div className="pdp-gallery-empty">Image coming soon</div>
      </div>
    );
  }

  const handleScroll = () => {
    const strip = stripRef.current;
    if (!strip || strip.clientWidth === 0) return;

    const slides = Array.from(strip.children) as HTMLElement[];
    const origin = slides[0]?.offsetLeft ?? 0;
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;

    slides.forEach((slide, index) => {
      const distance = Math.abs(slide.offsetLeft - origin - strip.scrollLeft);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });

    if (strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4) {
      nearest = slides.length - 1;
    }

    setActive(nearest);
  };

  const goTo = (index: number) => {
    const strip = stripRef.current;
    const slides = strip ? (Array.from(strip.children) as HTMLElement[]) : [];
    if (!strip || !slides[index]) return;

    strip.scrollTo({ left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: "smooth" });
  };

  return (
    <div className="pdp-gallery">
      <div className="pdp-gallery-frame">
        {discount > 0 ? <span className="pdp-badge">-{discount}%</span> : null}

        <div
          ref={stripRef}
          className="pdp-gallery-track"
          onScroll={handleScroll}
          role="region"
          aria-label={`${name} images`}
          tabIndex={0}
        >
          {images.map((src, index) => (
            <figure key={`${src}-${index}`} className="pdp-gallery-item">
              <img
                src={getCloudinaryImageUrl(src, 900)}
                srcSet={getCloudinarySrcSet(src, [500, 700, 900, 1200])}
                sizes="(max-width: 1023px) 82vw, 30vw"
                alt={`${name}, image ${index + 1} of ${images.length}`}
                loading={index < 2 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
                decoding="async"
              />
            </figure>
          ))}
        </div>
      </div>

      {images.length > 1 ? (
        <div className="pdp-dots">
          {images.map((src, index) => (
            <button
              key={`${src}-dot-${index}`}
              type="button"
              aria-label={`Show image ${index + 1}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => goTo(index)}
            >
              <span />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
