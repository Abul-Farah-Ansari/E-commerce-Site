"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { createPortal } from "react-dom";
import WishlistButton from "@/components/WishlistButton";

type Product = {
  _id: string;
  name: string;
  slug: string;
  description?: string;

  price: number;
  compareAtPrice?: number | null;

  images?: string[];
  stock?: number;

  status?: "active" | "draft" | "out_of_stock";

  featured?: boolean;
  newArrival?: boolean;
  trending?: boolean;
  sale?: boolean;
};

const CLOUDINARY_IMAGE_WIDTHS = [320, 480, 640, 800];
const PRODUCT_IMAGE_SIZES = "(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 30vw";
const FALLBACK_FASHION_IMAGE = "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85";

/**
 * Add Cloudinary transformations without changing the stored/original image.
 * Non-Cloudinary URLs are returned unchanged.
 */
const getOptimizedImageUrl = (imageUrl: string, width: number = 640) => {
  if (
    !imageUrl.includes("res.cloudinary.com/") ||
    !imageUrl.includes("/image/upload/")
  ) {
    return imageUrl;
  }

  const transformations = `f_auto,q_auto,w_${width},c_limit`;
  return imageUrl.replace(
    "/image/upload/",
    `/image/upload/${transformations}/`
  );
};

/** Build responsive candidates so mobile devices do not download desktop-sized files. */
const getOptimizedImageSrcSet = (imageUrl: string) => {
  if (
    !imageUrl.includes("res.cloudinary.com/") ||
    !imageUrl.includes("/image/upload/")
  ) {
    return undefined;
  }

  return CLOUDINARY_IMAGE_WIDTHS.map(
    (width) => `${getOptimizedImageUrl(imageUrl, width)} ${width}w`
  ).join(", ");
};

type ProductSectionProps = {
  title: string;
  subtitle?: string;
  type?: "all" | "new" | "featured" | "trending" | "sale";
  limit?: number;
};

export default function ProductSection({
  title,
  subtitle,
  type = "all",
  limit = 5,
}: ProductSectionProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saleSectionImageUrl, setSaleSectionImageUrl] = useState("");
  const sectionRef = useRef<HTMLElement | null>(null);
  const [sectionVisible, setSectionVisible] = useState(false);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [canScrollProductsLeft, setCanScrollProductsLeft] = useState(false);
  const [canScrollProductsRight, setCanScrollProductsRight] = useState(false);
  const [shareProduct, setShareProduct] = useState<Product | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const getProductShareUrl = (product: Product) => {
    if (typeof window === "undefined") return `/products/${product.slug}`;
    return `${window.location.origin}/products/${product.slug}`;
  };

  const copyProductShareUrl = async () => {
    if (!shareProduct) return;

    const url = getProductShareUrl(shareProduct);

    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch (copyError) {
      console.error("Unable to copy product link:", copyError);
    }
  };

  const shareProductLink = async () => {
    if (!shareProduct) return;

    const url = getProductShareUrl(shareProduct);

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: shareProduct.name,
          text: `Discover ${shareProduct.name} at House of Orive.`,
          url,
        });
      } catch (shareError) {
        // User cancellation is not an application error.
        if (shareError instanceof Error && shareError.name !== "AbortError") {
          console.error("Unable to share product:", shareError);
        }
      }
    } else {
      await copyProductShareUrl();
    }
  };


  /*
  ============================================================
  FETCH PRODUCTS
  ============================================================
  */

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/products", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data?.message || "Unable to load products."
          );
        }

        let items: Product[] = Array.isArray(data.products)
          ? data.products
          : [];

        /*
        ========================================================
        FILTER
        ========================================================
        */

        if (type === "new") {
          items = items.filter(
            (product) => product.newArrival
          );
        }

        if (type === "featured") {
          items = items.filter(
            (product) => product.featured
          );
        }

        if (type === "trending") {
          items = items.filter(
            (product) => product.trending
          );
        }

        if (type === "sale") {
          items = items.filter(
            (product) => product.sale
          );
        }

        setProducts(items);
      } catch (error) {
        console.error(
          "Product section error:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load products."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [type, limit]);

  /*
  ============================================================
  FETCH HOMEPAGE SALE FEATURE IMAGE
  ============================================================
  */

  useEffect(() => {
    if (type !== "sale") return;

    let cancelled = false;

    async function loadSaleSectionImage() {
      try {
        const response = await fetch("/api/page-hero?page=sale", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (cancelled || !data.success || !data.hero) return;

        const imageUrl =
          typeof data.hero.saleSectionImageUrl === "string"
            ? data.hero.saleSectionImageUrl.trim()
            : "";

        if (!cancelled) {
          setSaleSectionImageUrl(
            imageUrl.replace(/^http:\/\//i, "https://")
          );
        }
      } catch (error) {
        console.error(
          "Unable to load homepage sale feature image:",
          error
        );
      }
    }

    void loadSaleSectionImage();

    return () => {
      cancelled = true;
    };
  }, [type]);

  /*
  SECTION REVEAL — starts when the viewport reaches about 60% down
  (i.e. when the section enters the lower 40% of the screen).
  Repeats when scrolling away and back.
  */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSectionVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setSectionVisible(entry.isIntersecting);
      },
      {
        threshold: 0.01,
        // Treat the middle/lower viewport band as the trigger zone.
        rootMargin: "-60% 0px -10% 0px",
      }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);





  /*
  ============================================================
  PRODUCTS TO SHOW
  ============================================================
  */

  const pageSize = Math.max(1, limit);
  const visibleProducts = type === "new" || type === "trending" ? products : products.slice(0, pageSize);
  const canShowProductNavigation = type === "new" && products.length > pageSize;

  const updateCarouselButtons = () => {
    const viewport = carouselRef.current;
    if (!viewport) return;
    setCanScrollProductsLeft(viewport.scrollLeft > 2);
    setCanScrollProductsRight(
      viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 2
    );
  };

  const moveProductsOneStep = (direction: -1 | 1) => {
    const viewport = carouselRef.current;
    if (!viewport) return;
    const firstCard = viewport.querySelector<HTMLElement>(".product-card");
    if (!firstCard) return;
    const track = viewport.querySelector<HTMLElement>(".product-grid");
    const styles = track ? window.getComputedStyle(track) : null;
    const gap = styles ? Number.parseFloat(styles.columnGap || styles.gap || "0") : 0;
    viewport.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
      behavior: "smooth",
    });
  };

  useEffect(() => {
    if (type !== "new") return;
    const viewport = carouselRef.current;
    if (!viewport) return;
    updateCarouselButtons();
    const handleResize = () => updateCarouselButtons();
    viewport.addEventListener("scroll", updateCarouselButtons, { passive: true });
    window.addEventListener("resize", handleResize);
    return () => {
      viewport.removeEventListener("scroll", updateCarouselButtons);
      window.removeEventListener("resize", handleResize);
    };
  }, [type, products.length]);

  /*
  ============================================================
  HAS MORE
  ============================================================
  */

  /*
  ============================================================
  VIEW ALL
  ============================================================
  */

  /*
  ============================================================
  IMAGE
  ============================================================
  */

  const getProductImage = (
    product: Product
  ) => {
    return (
      product.images?.find((image) => typeof image === "string" && image.trim()) ||
      FALLBACK_FASHION_IMAGE
    );
  };

  // Keep original image URLs for the sale section. Rewriting Cloudinary URLs can
  // break URLs that already contain transformations, so sale images use the
  // exact URLs returned by the products API.
  const saleProductImageCandidates = Array.from(
    new Set(
      products.flatMap((product) => product.images || [])
        .filter((image): image is string => typeof image === "string" && Boolean(image.trim()))
        .map((image) => image.trim().replace(/^http:\/\//i, "https://"))
    )
  );

  // The independently uploaded homepage Sale image takes priority.
  // Sale-product images and the fallback remain available if it fails.
  const saleHeroImageCandidates = Array.from(
    new Set([
      ...(saleSectionImageUrl ? [saleSectionImageUrl] : []),
      ...saleProductImageCandidates,
      FALLBACK_FASHION_IMAGE,
    ])
  );

  const saleHeroInitialImage =
    saleHeroImageCandidates[0] || FALLBACK_FASHION_IMAGE;

  // Each right-side sale card tries its own image first, then other available
  // sale-product images, and finally the fallback. This avoids blank cards
  // when one product has a stale or inaccessible image URL.
  const getSaleImageCandidates = (product: Product) => {
    const ownImages = (product.images || [])
      .filter((image): image is string => typeof image === "string" && Boolean(image.trim()))
      .map((image) => image.trim().replace(/^http:\/\//i, "https://"));

    return Array.from(new Set([
      ...ownImages,
      ...saleHeroImageCandidates,
      FALLBACK_FASHION_IMAGE,
    ]));
  };

  /*
  ============================================================
  RENDER
  ============================================================
  */

  return (
    <section ref={sectionRef} className={`product-section section-reveal ${type === "new" ? "is-new-arrivals" : ""} ${type === "trending" ? "is-trending-products" : ""} ${type === "sale" ? "is-sale-edit" : ""} ${sectionVisible ? "section-visible" : ""}`}>

      {/* HEADER */}

      <div className="product-section-header">

        <div>
          {type !== "sale" && subtitle && (
            <span className="section-eyebrow">
              {subtitle}
            </span>
          )}

          <h2>
            {title}
          </h2>
        </div>

        {type !== "sale" && (
          <div className="section-header-actions">
            <div className="section-count">
              <strong>
                {String(products.length).padStart(2, "0")}
              </strong>
              <span>PRODUCTS</span>
            </div>
          </div>
        )}

      </div>

      {/* ERROR */}

      {error && (
        <div className="product-error">

          <Icon
            icon="solar:danger-circle-linear"
            width={20}
          />

          <span>
            {error}
          </span>

        </div>
      )}

      {/* LOADING */}

      {loading && (
        <div className="product-grid">

          {Array.from({
            length: 5,
          }).map((_, index) => (
            <div
              key={index}
              className="product-skeleton"
            />
          ))}

        </div>
      )}

      {/* PRODUCTS */}

      {!loading && !error && visibleProducts.length > 0 && (
        type === "sale" ? (
          <div className="sale-feature-layout">
            <div className="sale-feature-left">
              <div className="sale-feature-image">
                <img
                  src={saleHeroInitialImage}
                  data-candidates={JSON.stringify(saleHeroImageCandidates)}
                  data-candidate-index="0"
                  alt="House of Orive sale collection"
                  loading="eager"
                  fetchPriority="high"
                  onError={(event) => {
                    const image = event.currentTarget;
                    const candidates = JSON.parse(image.dataset.candidates || "[]") as string[];
                    const nextIndex = Number(image.dataset.candidateIndex || "0") + 1;

                    if (nextIndex < candidates.length) {
                      image.dataset.candidateIndex = String(nextIndex);
                      image.src = candidates[nextIndex];
                      return;
                    }

                    if (image.dataset.fallbackApplied !== "true") {
                      image.dataset.fallbackApplied = "true";
                      image.src = FALLBACK_FASHION_IMAGE;
                      return;
                    }

                    // Keep the sale panel and its copy visible even if every image URL fails.
                    image.style.display = "none";
                  }}
                />
                <div className="sale-feature-overlay">
                  <span className="sale-feature-kicker">THE HOUSE OF ORIVE EDIT</span>
                  <h3>Exceptional pieces.<br />Special prices.</h3>
                  <p>Discover considered styles from the collection, now at special prices.</p>
                </div>
              </div>
            </div>

            <div className="sale-feature-products">
              <div className="sale-marquee-viewport" aria-label="Sale products">
                <div className="sale-marquee-track">
                  {[...products, ...products].map((product, index) => (
                    <article className="sale-marquee-card" key={`${product._id}-${index}`}>
                      <Link href={`/products/${product.slug}`} className="sale-marquee-image">
                        <img
                          src={getSaleImageCandidates(product)[0]}
                          data-candidates={JSON.stringify(getSaleImageCandidates(product))}
                          data-candidate-index="0"
                          alt={product.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(event) => {
                            const image = event.currentTarget;
                            let candidates: string[] = [];

                            try {
                              candidates = JSON.parse(image.dataset.candidates || "[]") as string[];
                            } catch {
                              candidates = [];
                            }

                            const nextIndex = Number(image.dataset.candidateIndex || "0") + 1;
                            if (nextIndex < candidates.length) {
                              image.dataset.candidateIndex = String(nextIndex);
                              image.src = candidates[nextIndex];
                            } else {
                              image.style.display = "none";
                            }
                          }}
                        />
                      </Link>
                      <div className="sale-marquee-info">
                        <div className="sale-marquee-copy">
                          <Link href={`/products/${product.slug}`} className="sale-mini-name">{product.name}</Link>
                          <span className="sale-mini-brand">HOUSE OF ORIVE</span>
                          <div className="sale-mini-prices">
                            <strong>₹{Number(product.price).toLocaleString("en-IN")}</strong>
                            {product.compareAtPrice && product.compareAtPrice > product.price && (
                              <>
                                <del>₹{Number(product.compareAtPrice).toLocaleString("en-IN")}</del>
                                <span>{Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}% OFF</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="sale-mini-wishlist">
                          <WishlistButton productId={product._id} />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
              <Link href="/sale" className="sale-shop-now sale-shop-now-right">
                <span>SHOP NOW</span>
                <Icon icon="solar:arrow-up-right-linear" width={19} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="product-carousel-shell">
            {canShowProductNavigation && (
              <button
                type="button"
                className="new-arrivals-side-arrow new-arrivals-side-arrow-left"
                onClick={() => moveProductsOneStep(-1)}
                disabled={!canScrollProductsLeft}
                aria-label="Slide products left"
              >
                <Icon icon="solar:arrow-left-linear" width={21} />
              </button>
            )}

            <div className={`product-carousel-viewport ${type === "new" ? "new-arrivals-viewport" : ""}`} ref={type === "new" ? carouselRef : undefined}>
              <div className={`product-grid ${type === "new" ? "product-grid-track" : ""}`}>
                {visibleProducts.map((product, index) => (
                  <article
                    key={product._id}
                    className={`product-card product-reveal ${type === "trending" ? "instagram-product-card" : ""}`}
                    style={{ "--reveal-delay": `${index * 110}ms` } as React.CSSProperties}
                  >
                    {type === "trending" && (
                      <div className="instagram-post-header">
                        <img
                          className="instagram-brand-avatar"
                          src="/images/orive-instagram-logo.jpg"
                          alt="House of Orive"
                          width={36}
                          height={36}
                          loading="eager"
                          decoding="async"
                        />
                        <div className="instagram-brand-details">
                          <strong>houseoforive</strong>
                          <span>House of Orive</span>
                        </div>
                        <Icon icon="solar:menu-dots-bold" width={19} aria-hidden="true" />
                      </div>
                    )}

                    <Link href={`/products/${product.slug}`} className="instagram-post-image-link">
                      <div className="product-image-wrap">
                        <div className={`product-image-stack ${product.images?.[1] ? "has-secondary" : ""}`}>
                          <img
                            src={getOptimizedImageUrl(getProductImage(product), 640)}
                            srcSet={getOptimizedImageSrcSet(getProductImage(product))}
                            sizes={PRODUCT_IMAGE_SIZES}
                            alt={product.name}
                            className="product-image-primary"
                            loading="lazy"
                            decoding="async"
                            onError={(event) => {
                              const image = event.currentTarget;
                              if (image.dataset.fallbackApplied !== "true") {
                                image.dataset.fallbackApplied = "true";
                                image.src = FALLBACK_FASHION_IMAGE;
                                image.removeAttribute("srcSet");
                              } else {
                                image.style.display = "none";
                              }
                            }}
                          />
                          {product.images && product.images.length > 1 && product.images[1] && (
                            <img
                              src={getOptimizedImageUrl(product.images[1], 640)}
                              srcSet={getOptimizedImageSrcSet(product.images[1])}
                              sizes={PRODUCT_IMAGE_SIZES}
                              alt={`${product.name} - alternate view`}
                              className="product-image-secondary"
                              loading="lazy"
                              decoding="async"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          )}
                        </div>
                        {type !== "trending" && <WishlistButton productId={product._id} />}
                        <div className="product-arrow"><Icon icon="solar:arrow-up-right-linear" width={18} /></div>
                      </div>
                    </Link>

                    {type === "trending" ? (
                      <div className="instagram-post-footer">
                        <div className="instagram-post-actions">
                          <WishlistButton productId={product._id} />
                          <button
                            type="button"
                            className="instagram-view-product instagram-share-button"
                            aria-label={`Share ${product.name}`}
                            title="Share product"
                            onClick={() => {
                              setShareProduct(product);
                              setShareCopied(false);
                            }}
                          >
                            <Icon icon="solar:share-linear" width={22} />
                          </button>
                        </div>
                        <Link href={`/products/${product.slug}`} className="instagram-post-caption">
                          <strong>{product.name}</strong>
                          <span>Discover this look at House of Orive.</span>
                        </Link>
                        <div className="instagram-post-price">
                          <strong>₹{Number(product.price).toLocaleString("en-IN")}</strong>
                          {product.compareAtPrice && product.compareAtPrice > product.price && (
                            <>
                              <del>₹{Number(product.compareAtPrice).toLocaleString("en-IN")}</del>
                              <span>{Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}% OFF</span>
                            </>
                          )}
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="product-info">
                          <div>
                            <h3>{product.name}</h3>
                            <span className="product-category">HOUSE OF ORIVE</span>
                          </div>
                          <div className="product-price">
                            <span className="current-price">₹{Number(product.price).toLocaleString("en-IN")}</span>
                            {product.compareAtPrice && product.compareAtPrice > product.price && (
                              <div className="price-meta">
                                <del>₹{Number(product.compareAtPrice).toLocaleString("en-IN")}</del>
                                <span className="discount-percent">{Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}% OFF</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {canShowProductNavigation && (
              <button
                type="button"
                className="new-arrivals-side-arrow new-arrivals-side-arrow-right"
                onClick={() => moveProductsOneStep(1)}
                disabled={!canScrollProductsRight}
                aria-label="Slide products right"
              >
                <Icon icon="solar:arrow-right-linear" width={21} />
              </button>
            )}
          </div>
        )
      )}

      {/* NO PRODUCTS */}

      {!loading &&
        !error &&
        products.length === 0 && (

          <div className="no-products">
            No products available.
          </div>

        )}

      {type === "trending" && shareProduct && typeof document !== "undefined" ? createPortal((
        <div
          className="instagram-share-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShareProduct(null);
          }}
        >
          <section
            className="instagram-share-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="instagram-share-title"
          >
            <button
              type="button"
              className="instagram-share-close"
              aria-label="Close share dialog"
              onClick={() => setShareProduct(null)}
            >
              <Icon icon="solar:close-circle-linear" width={25} />
            </button>

            <span className="instagram-share-kicker">HOUSE OF ORIVE</span>
            <h3 id="instagram-share-title">Share this look</h3>
            <p>{shareProduct.name}</p>

            <div className="instagram-share-link-row">
              <input
                type="text"
                readOnly
                value={getProductShareUrl(shareProduct)}
                aria-label="Product share link"
                onFocus={(event) => event.currentTarget.select()}
              />
              <button type="button" onClick={copyProductShareUrl}>
                <Icon icon={shareCopied ? "solar:check-circle-linear" : "solar:copy-linear"} width={18} />
                {shareCopied ? "Copied" : "Copy"}
              </button>
            </div>

            <button
              type="button"
              className="instagram-share-native"
              onClick={shareProductLink}
            >
              <Icon icon="solar:share-linear" width={19} />
              Share link
            </button>
          </section>
        </div>
        ), document.body) : null}

      <style jsx>{`

        .product-section {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
          padding: 100px 48px;
        }

        /* HEADER */

        .product-section-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          padding-bottom: 35px;
          border-bottom: 1px solid #e6e3de;
        }

        .section-eyebrow {
          display: block;
          margin-bottom: 12px;
          color: #99948c;
          font-family: var(--font-dm-sans);
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .22em;
          text-transform: uppercase;
        }

        .product-section-header h2 {
          margin: 0;
          color: #151515;
          font-family: var(--font-bodoni);
          font-size: clamp(
            48px,
            5vw,
            76px
          );
          font-weight: 400;
          line-height: .85;
          letter-spacing: -.055em;
        }

        .section-count {
          display: flex;
          align-items: baseline;
          gap: 8px;
        }

        .section-count strong {
          font-family: var(--font-bodoni);
          font-size: 32px;
          font-weight: 400;
        }

        .section-count span {
          color: #99948c;
          font-family: var(--font-dm-sans);
          font-size: 7px;
          font-weight: 700;
          letter-spacing: .15em;
        }

        /* GRID */

        .product-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          padding-top: 30px;
        }

        /* CARD */

        /* CLEAR SCROLL REVEAL */
         .product-reveal {
           opacity: 0;
           filter: blur(5px);
           transform: translate3d(0, 52px, 0) scale(0.975);
           transition:
             opacity 850ms cubic-bezier(.16, 1, .3, 1),
             transform 850ms cubic-bezier(.16, 1, .3, 1),
             filter 850ms cubic-bezier(.16, 1, .3, 1);
           transition-delay: var(--reveal-delay, 0ms);
           will-change: opacity, transform, filter;
         }

         .product-reveal.is-visible {
           opacity: 1;
           filter: blur(0);
           transform: translate3d(0, 0, 0) scale(1);
         }

         .product-reveal.is-visible .product-image-wrap {
           animation: orive-image-reveal 900ms cubic-bezier(.16, 1, .3, 1) both;
           animation-delay: var(--reveal-delay, 0ms);
         }

         @keyframes orive-image-reveal {
           from {
             clip-path: inset(8% 0 8% 0);
           }
           to {
             clip-path: inset(0 0 0 0);
           }
         }

         /* SECTION + PRODUCT REVEAL */
         .section-reveal {
           opacity: 0;
           transform: translate3d(0, 48px, 0);
           transition:
             opacity 800ms cubic-bezier(.16, 1, .3, 1),
             transform 800ms cubic-bezier(.16, 1, .3, 1);
           will-change: opacity, transform;
         }

         .section-reveal.section-visible {
           opacity: 1;
           transform: translate3d(0, 0, 0);
         }

         .product-reveal {
           opacity: 0;
           filter: blur(5px);
           transform: translate3d(0, 38px, 0) scale(.98);
           transition:
             opacity 750ms cubic-bezier(.16, 1, .3, 1),
             transform 750ms cubic-bezier(.16, 1, .3, 1),
             filter 750ms cubic-bezier(.16, 1, .3, 1);
           transition-delay: var(--reveal-delay, 0ms);
           will-change: opacity, transform, filter;
         }

         .section-visible .product-reveal {
           opacity: 1;
           filter: blur(0);
           transform: translate3d(0, 0, 0) scale(1);
         }

         @media (prefers-reduced-motion: reduce) {
           .section-reveal,
           .section-reveal.section-visible,
           .product-reveal,
           .section-visible .product-reveal {
             opacity: 1;
             filter: none;
             transform: none;
             transition: none;
             transition-delay: 0ms;
             will-change: auto;
           }
         }

         .product-card {
          display: block;
          min-width: 0;
          color: #171613;
          text-decoration: none;
        }

        .product-image-wrap {
          position: relative;
          width: 100%;
          aspect-ratio: 3 / 4;
          overflow: hidden;
          background: #f2f0eb;
          isolation: isolate;
        }

        .product-image-stack {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          background: #f2f0eb;
        }

        .product-image-stack img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
          will-change: transform;
          transition:
            transform .7s cubic-bezier(.22, 1, .36, 1),
            opacity .35s ease;
        }

        .product-image-primary {
          opacity: 1;
          transform: translateX(0) scale(1);
        }

        .product-image-secondary {
          opacity: 1;
          transform: translateX(100%) scale(1);
        }

        /* Slide the alternate image in like a quiet editorial carousel. */
        .product-card:hover .product-image-stack.has-secondary .product-image-primary {
          transform: translateX(-100%) scale(1);
        }

        .product-card:hover .product-image-stack.has-secondary .product-image-secondary {
          transform: translateX(0) scale(1);
        }

        /* When there is no alternate image, keep the main image visible. */
        .product-card:hover .product-image-stack:not(.has-secondary) .product-image-primary {
          transform: scale(1.045);
        }

        .product-card:focus-visible .product-image-stack.has-secondary .product-image-primary {
          transform: translateX(-100%);
        }

        .product-card:focus-visible .product-image-stack.has-secondary .product-image-secondary {
          transform: translateX(0);
        }

        /* ARROW */

        .product-arrow {
          position: absolute;
          right: 14px;
          top: 14px;
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background:
            rgba(
              255,
              255,
              255,
              .92
            );
          opacity: 0;
          transform:
            translateY(6px);
          transition:
            opacity .3s ease,
            transform .3s ease;
        }

        .product-card:hover
        .product-arrow {
          opacity: 1;
          transform:
            translateY(0);
        }

        /* INFO */

        .product-info {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 14px;
          padding: 17px 2px 0;
        }

        .product-info > div:first-child {
          min-width: 0;
        }

        .product-info h3 {
          margin: 0;
          color: #171613;
          font-family: var(--font-dm-sans);
          font-size: 14px;
          font-weight: 500;
          line-height: 1.4;
          letter-spacing: -.02em;
          transition: color .25s ease;
        }

        .product-card:hover .product-info h3 {
          color: #777064;
        }

        .product-category {
          display: block;
          margin-top: 7px;
          color: #99948c;
          font-family: var(--font-dm-sans);
          font-size: 8px;
          font-weight: 600;
          letter-spacing: .16em;
        }

        .product-price {
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 5px;
          padding: 1px 0 0;
          color: #171613;
          font-family: var(--font-dm-sans);
          font-size: 14px;
          font-weight: 600;
          letter-spacing: -.025em;
          white-space: nowrap;
        }

        .price-meta {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 7px;
        }

        .product-price del {
          color: #a7a197;
          font-size: 11px;
          font-weight: 400;
          letter-spacing: 0;
        }

        .discount-percent {
          color: #8a4b3c;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .06em;
        }

        .product-price .current-price {
          display: inline-flex;
          align-items: baseline;
          gap: 2px;
        }

        /* VIEW ALL */

        /* SKELETON */

        .product-skeleton {
          aspect-ratio: 3 / 4;
          background:
            linear-gradient(
              100deg,
              #e9e7e2 20%,
              #f6f4f0 40%,
              #e9e7e2 60%
            );
          background-size:
            220% 100%;
          animation:
            skeleton 1.5s infinite;
        }

        @keyframes skeleton {
          from {
            background-position:
              200% 0;
          }

          to {
            background-position:
              -20% 0;
          }
        }

        /* ERROR */

        .product-error {
          margin-top: 30px;
          padding: 18px;
          display: flex;
          align-items: center;
          gap: 10px;
          border:
            1px solid #e5e2dd;
          color: #777;
          font-family: var(--font-dm-sans);
          font-size: 10px;
        }

        /* EMPTY */

        .no-products {
          padding: 80px 0;
          text-align: center;
          color: #888;
          font-family: var(--font-dm-sans);
          font-size: 11px;
        }

        /* TABLET */

        @media (prefers-reduced-motion: reduce) {
           .product-reveal,
           .product-reveal.is-visible {
             opacity: 1;
             filter: none;
             transform: none;
             transition: none;
             transition-delay: 0ms;
             animation: none;
             will-change: auto;
           }

           .product-reveal.is-visible .product-image-wrap {
             animation: none;
           }
         }

         @media (max-width: 1100px) {

          .product-section {
            padding:
              80px 28px;
          }

          .product-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 16px;
          }

        }

        /* INSTAGRAM-STYLE TRENDING POSTS */
        .product-section.is-trending-products .product-grid {
          grid-template-columns: repeat(4, minmax(0, 1fr));
          align-items: start;
          gap: 22px;
        }
        .product-section.is-trending-products .instagram-product-card {
          min-width: 0;
          overflow: hidden;
          background: #fff;
          border: 1px solid #e9e6e1;
          border-radius: 13px;
          box-shadow: 0 8px 24px rgba(35, 28, 22, .055);
        }
        .instagram-post-header {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 58px;
          padding: 9px 12px;
          color: #24211e;
        }
        .instagram-brand-avatar {
          display: block;
          flex: 0 0 36px;
          width: 36px;
          height: 36px;
          border: 1px solid rgba(75, 95, 155, 0.28);
          border-radius: 50%;
          object-fit: cover;
          object-position: center;
          background: #4b5f9b;
        }
        .instagram-brand-details { display: flex; flex: 1; flex-direction: column; gap: 2px; min-width: 0; }
        .instagram-brand-details strong { color: #24211e; font-size: 11px; font-weight: 700; letter-spacing: .01em; }
        .instagram-brand-details span { color: #77716b; font-size: 9px; }
        .instagram-post-header :global(svg) { color: #292521; }
        .product-section.is-trending-products .instagram-post-image-link { display: block; color: inherit; text-decoration: none; }
        .product-section.is-trending-products .product-image-wrap {
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 0;
          background: #f0ede8;
        }
        .product-section.is-trending-products .product-image-stack { background: #f0ede8; }
        .product-section.is-trending-products .product-image-stack img { object-fit: cover; }
        .product-section.is-trending-products .product-arrow { display: none; }
        .instagram-post-footer { padding: 10px 12px 13px; color: #24211e; }
        .instagram-post-actions {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 14px;
          min-height: 34px;
          margin: 0 0 8px;
        }
        .instagram-post-actions :global(button) {
          position: relative !important;
          inset: auto !important;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 30px;
          width: 30px;
          height: 30px;
          margin: 0 !important;
          padding: 0;
          border: 0;
          background: transparent;
          color: #24211e;
          transform: none !important;
          cursor: pointer;
        }

        /* Keep wishlist and share actions in the Instagram action row,
           never absolutely positioned over the profile avatar/image. */
        .product-section.is-trending-products .instagram-post-actions {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }

        .product-section.is-trending-products .instagram-post-actions :global(button) {
          position: relative !important;
          top: auto !important;
          right: auto !important;
          bottom: auto !important;
          left: auto !important;
        }
        .instagram-post-actions :global(button:hover) {
          background: transparent;
          box-shadow: none;
        }
        .instagram-post-actions :global(button) { margin: 0; }

        /* Instagram-style wishlist state: active heart stays red. */
        .product-section.is-trending-products .instagram-post-actions :global(.wishlist-button.active) {
          color: #e1306c !important;
          opacity: 1 !important;
        }

        .product-section.is-trending-products .instagram-post-actions :global(.wishlist-button.active svg) {
          color: #e1306c !important;
          fill: #e1306c !important;
        }

        .instagram-view-product { display: inline-flex; align-items: center; justify-content: center; color: #24211e; text-decoration: none; }
        .instagram-post-caption { display: flex; flex-direction: column; gap: 3px; color: #24211e; text-decoration: none; font-size: 11px; line-height: 1.45; }
        .instagram-post-caption strong { font-weight: 700; }
        .instagram-post-caption span { color: #5e5953; }
        .instagram-post-price { display: flex; align-items: baseline; flex-wrap: wrap; gap: 7px; margin-top: 8px; font-size: 11px; }
        .instagram-post-price strong { color: #24211e; font-weight: 700; }
        .instagram-post-price del { color: #96908a; font-size: 10px; }
        .instagram-post-price span { color: #8b4036; font-size: 9px; font-weight: 700; letter-spacing: .04em; }

        @media (max-width: 1100px) {
          .product-section.is-trending-products .product-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 16px;
          }
        }

        /* MOBILE */

        @media (max-width: 700px) {

          .product-section {
            padding:
              65px 16px;
          }

          .product-section-header {
            padding-bottom: 25px;
          }

          .product-section-header h2 {
            font-size: 47px;
          }

          .section-count {
            display: none;
          }

          .product-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            padding-top: 25px;
          }

          .product-section.is-trending-products .product-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
          .instagram-post-header { min-height: 49px; gap: 7px; padding: 7px 8px; }
          .instagram-brand-avatar { flex-basis: 30px; width: 30px; height: 30px; font-size: 20px; }
          .instagram-brand-details strong { font-size: 9px; }
          .instagram-brand-details span { font-size: 8px; }
          .instagram-post-footer { padding: 8px 9px 10px; }
          .instagram-post-actions { gap: 10px; margin-bottom: 6px; }
          .instagram-post-caption { font-size: 10px; }
          .instagram-post-price { font-size: 10px; gap: 5px; }

          .product-info {
            display: block;
          }

          .product-price {
            align-items: flex-start;
            margin-top: 8px;
          }

          .product-info h3 {
            font-size: 12px;
          }

          .product-info {
            gap: 8px;
            padding-top: 11px;
          }

          .product-price {
            font-size: 12px;
          }

          .product-price del {
            font-size: 9px;
          }

          .price-meta {
            justify-content: flex-start;
          }

          .discount-percent {
            font-size: 8px;
          }

          .product-arrow {
            display: none;
          }


        }

        /* REFINED DARK COCOA NEW ARRIVALS — scoped to this section only */
        .product-carousel-shell {
          position: relative;
          width: 100%;
        }

        .product-carousel-viewport {
          width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          scroll-behavior: smooth;
          scrollbar-width: none;
        }

        .product-carousel-viewport::-webkit-scrollbar {
          display: none;
        }

        .new-arrivals-side-arrow {
          position: absolute;
          z-index: 5;
          top: 50%;
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(226, 199, 168, .55);
          border-radius: 50%;
          background: rgba(39, 25, 19, .96);
          color: #f4e8da;
          cursor: pointer;
          box-shadow: 0 5px 18px rgba(0, 0, 0, .22);
          transition: background .25s ease, color .25s ease, opacity .25s ease, transform .25s ease;
        }

        .new-arrivals-side-arrow-left { left: -22px; }
        .new-arrivals-side-arrow-right { right: -22px; }

        .new-arrivals-side-arrow:hover:not(:disabled) {
          background: #e4c5a0;
          color: #2b1b14;
          transform: scale(1.06);
        }

        .new-arrivals-side-arrow:disabled {
          opacity: .28;
          cursor: not-allowed;
        }

        .product-section.is-new-arrivals {
          width: 100%;
          max-width: none;
          margin: 0;
          padding: 54px 52px 62px;
          position: relative;
          overflow: hidden;
          color: #f5eee5;
          background:
            radial-gradient(ellipse at 14% 0%, rgba(151, 111, 77, .16), transparent 42%),
            linear-gradient(135deg, #302019 0%, #281a15 54%, #211510 100%);
        }

        .product-section.is-new-arrivals::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: .08;
          background-image:
            repeating-linear-gradient(0deg, rgba(255,255,255,.045) 0, rgba(255,255,255,.045) 1px, transparent 1px, transparent 5px);
        }

        .product-section.is-new-arrivals > * {
          position: relative;
          z-index: 1;
        }

        /* Hide the small subtitle above the title for a cleaner editorial header. */
        .product-section.is-new-arrivals .section-eyebrow {
          display: none;
        }

        .product-section.is-new-arrivals .product-carousel-viewport {
          width: 100%;
          max-width: 100%;
          padding-top: 26px;
          overflow-x: auto;
          overflow-y: hidden;
          box-sizing: border-box;
        }

        .product-section.is-new-arrivals .product-section-header {
          align-items: flex-end;
          padding-bottom: 20px;
          border-bottom: 1px solid rgba(232, 211, 187, .24);
        }

        .product-section.is-new-arrivals .product-section-header h2 {
          color: #f4eadc;
          font-size: clamp(46px, 5.4vw, 76px);
          line-height: .98;
          letter-spacing: -.055em;
          text-shadow: 0 2px 20px rgba(0,0,0,.12);
        }

        .product-section.is-new-arrivals .section-count strong {
          color: #e0c19b;
          font-size: 36px;
        }

        .product-section.is-new-arrivals .section-count span {
          color: #c0a487;
        }

        .product-section.is-new-arrivals .product-grid-track {
          /* Fixed implicit columns keep every product card the same width. */
          display: grid;
          grid-auto-flow: column;
          grid-auto-columns: calc((100% - 72px) / 5);
          grid-template-columns: none;
          grid-template-rows: auto;
          align-items: start;
          gap: 18px;
          width: 100%;
          min-width: 100%;
          padding-top: 0;
          box-sizing: border-box;
        }

        /* Each card fills one of the five equal desktop grid columns. */
        .product-section.is-new-arrivals .product-grid-track .product-card {
          display: block;
          width: 100% !important;
          max-width: none !important;
          min-width: 0 !important;
          box-sizing: border-box;
        }

        .product-section.is-new-arrivals .product-grid-track .product-image-wrap {
          width: 100%;
          height: auto;
          aspect-ratio: 4 / 5;
          flex: none;
        }

        .product-section.is-new-arrivals .product-grid-track .product-image-stack,
        .product-section.is-new-arrivals .product-grid-track .product-image-stack img {
          width: 100%;
          height: 100%;
        }

        /* Keep the product information area dark and make every text level readable. */
        .product-section.is-new-arrivals .product-card {
          min-width: 0;
          padding: 0 0 4px;
          background: transparent;
          border: 0;
          color: #f5eee5;
          box-shadow: none;
          transition: transform .35s ease;
        }

        .product-section.is-new-arrivals .product-card:hover {
          transform: translateY(-4px);
          box-shadow: none;
        }

        .product-section.is-new-arrivals .product-image-wrap {
          aspect-ratio: 4 / 5;
          background: #49362b;
          border: 1px solid rgba(230, 211, 188, .16);
        }

        .product-section.is-new-arrivals .product-info {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 9px;
          padding: 13px 2px 0;
        }

        .product-section.is-new-arrivals .product-info h3 {
          color: #fff8ef;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.45;
          letter-spacing: .005em;
        }

        .product-section.is-new-arrivals .product-card:hover .product-info h3 {
          color: #e4c5a0;
        }

        .product-section.is-new-arrivals .product-category {
          margin-top: 5px;
          color: #c5a584;
          font-size: 8px;
          letter-spacing: .2em;
        }

        .product-section.is-new-arrivals .product-price {
          align-items: flex-start;
          gap: 5px;
          color: #fff5e9;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: .01em;
        }

        .product-section.is-new-arrivals .product-price del {
          color: #c0aa96;
          opacity: .9;
        }

        .product-section.is-new-arrivals .price-meta {
          justify-content: flex-start;
        }

        .product-section.is-new-arrivals .discount-percent {
          color: #e2a18a;
        }

        /* Remove the repeated NEW ARRIVAL tag from each image. */
        .product-section.is-new-arrivals .new-arrival-label {
          display: none;
        }

        .product-section.is-new-arrivals .product-arrow {
          background: rgba(37, 24, 18, .9);
          color: #fff5e9;
          border: 1px solid rgba(255,255,255,.2);
        }

        .product-section.is-new-arrivals .product-skeleton {
          background: linear-gradient(100deg, #3b2920 20%, #503a2d 40%, #3b2920 60%);
          background-size: 220% 100%;
        }

        .product-section.is-new-arrivals .no-products,
        .product-section.is-new-arrivals .product-error {
          color: #ead9c6;
          border-color: rgba(232, 211, 187, .22);
        }

        @media (max-width: 1100px) {
          .product-section.is-new-arrivals {
            padding: 48px 28px 54px;
          }
          .product-section.is-new-arrivals .product-grid-track {
            grid-auto-columns: calc((100% - 32px) / 3);
            gap: 16px;
          }
          .new-arrivals-side-arrow-left { left: -14px; }
          .new-arrivals-side-arrow-right { right: -14px; }
        }

        @media (max-width: 700px) {
          .product-section.is-new-arrivals {
            padding: 42px 16px 48px;
          }
          .product-section.is-new-arrivals .product-section-header {
            padding-bottom: 17px;
          }
          .product-section.is-new-arrivals .product-section-header h2 {
            font-size: clamp(40px, 10vw, 54px);
          }
          .product-section.is-new-arrivals .product-grid-track {
            grid-auto-columns: calc((100% - 11px) / 2);
            gap: 11px;
          }
          .product-section.is-new-arrivals .product-carousel-viewport { padding-top: 20px; }
          .new-arrivals-side-arrow {
            width: 36px;
            height: 36px;
          }
          .new-arrivals-side-arrow-left { left: -10px; }
          .new-arrivals-side-arrow-right { right: -10px; }
          .product-section.is-new-arrivals .product-info {
            padding: 10px 1px 0;
            gap: 7px;
          }
          .product-section.is-new-arrivals .product-info h3 {
            font-size: 11px;
          }
          .product-section.is-new-arrivals .product-price {
            font-size: 12px;
          }
          .product-section.is-new-arrivals .section-count {
            display: none;
          }
        }


        /* SALE — editorial campaign image with a compact product selection */
        .product-section.is-sale-edit {
          max-width: none;
          padding: 22px 52px 26px;
          color: #38251f;
          background: #eee8df;
          position: relative;
          overflow: hidden;
          border-top: 1px solid #ded2c5;
          border-bottom: 1px solid #ded2c5;
        }

        .product-section.is-sale-edit .product-section-header {
          padding-bottom: 18px;
          border-bottom: 1px solid #d8c9ba;
        }

        .product-section.is-sale-edit .section-eyebrow,
        .product-section.is-sale-edit .section-header-actions {
          display: none;
        }

        .product-section.is-sale-edit .product-section-header h2 {
          font-size: clamp(44px, 4.2vw, 64px);
          line-height: .92;
        }

        .product-section.is-sale-edit::before {
          content: "";
          position: absolute;
          top: 0; right: 52px; width: 92px; height: 4px;
          background: #783b35;
        }

        .product-section.is-sale-edit > * { position: relative; z-index: 1; }
        .product-section.is-sale-edit .product-section-header {
          align-items: flex-end; padding-bottom: 18px; border-bottom: 1px solid #cfc1b3;
        }
        .product-section.is-sale-edit .section-eyebrow {
          display: block; margin-bottom: 13px; color: #8a6557; font-size: 9px; letter-spacing: .24em;
        }
        .product-section.is-sale-edit .product-section-header h2 {
          color: #3c2520; font-family: var(--font-bodoni); font-size: clamp(54px, 6vw, 86px);
          line-height: .9; letter-spacing: -.06em;
        }
        .product-section.is-sale-edit .section-count strong { color: #783b35; font-size: 38px; }
        .product-section.is-sale-edit .section-count span { color: #927d6c; }

        .sale-feature-layout {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
          gap: clamp(24px, 3vw, 46px);
          padding-top: 12px;
          align-items: start;
        }
        .sale-feature-image {
          position: relative;
          min-width: 0;
          height: clamp(500px, 38vw, 610px);
          min-height: 500px;
          overflow: hidden;
          background: #c9b8a6;
          isolation: isolate;
        }
        .sale-feature-image::after {
          content: ""; position: absolute; inset: 0; z-index: 1;
          background: linear-gradient(180deg, rgba(24,15,12,.02) 30%, rgba(24,15,12,.72) 100%);
        }
        .sale-feature-image > img {
          position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
          object-position: center 30%; transition: transform 1s cubic-bezier(.2,.7,.2,1);
        }
        .sale-feature-image:hover > img { transform: scale(1.035); }
        .sale-feature-overlay {
          position: absolute; z-index: 2; left: clamp(22px, 3vw, 42px); right: 22px; bottom: clamp(26px, 3vw, 42px);
          max-width: 420px; color: #fffaf3;
        }
        .sale-feature-kicker {
          display: block; margin-bottom: 15px; color: #e4c9ad; font-size: 9px; font-weight: 700;
          letter-spacing: .24em;
        }
        .sale-feature-overlay h3 {
          margin: 0; font-family: var(--font-cormorant, Georgia, "Times New Roman", serif);
          font-size: clamp(42px, 4vw, 64px); font-weight: 400; line-height: .98; letter-spacing: -.035em;
        }
        .sale-feature-overlay p {
          max-width: 340px; margin: 18px 0 24px; color: rgba(255,250,243,.88);
          font-family: var(--font-cormorant, Georgia, "Times New Roman", serif); font-size: 17px; line-height: 1.55;
        }
        .sale-feature-left {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          width: 100%;
          min-width: 0;
        }

        /* Keep the independently uploaded Sale image visible at every breakpoint. */
        .product-section.is-sale-edit .sale-feature-image {
          display: block;
          width: 100%;
          min-width: 0;
          align-self: stretch;
          flex: 0 0 auto;
        }

        .product-section.is-sale-edit .sale-feature-image > img {
          display: block;
          width: 100%;
          height: 100%;
        }
        .sale-shop-now {
          display: inline-flex; align-items: center; justify-content: space-between; gap: 34px;
          min-width: min(100%, 230px); margin-top: 16px; padding: 15px 19px;
          border: 1px solid #5a382f; background: #5a382f; color: #f7f0e7;
          text-decoration: none; font-size: 9px; font-weight: 700; letter-spacing: .15em;
          transition: background .25s ease, color .25s ease, border-color .25s ease;
        }
        .sale-shop-now:hover { background: transparent; color: #5a382f; border-color: #5a382f; }
        .sale-shop-now span { white-space: nowrap; }
        .sale-shop-now :global(svg) { flex: 0 0 auto; }
        .sale-shop-now-right {
          display: flex;
          align-items: center;
          justify-content: space-between;
          align-self: center;
          flex: 0 0 auto;
          width: 240px;
          min-height: 58px;
          margin: auto auto;
          padding: 0 22px;
          border: 1px solid #5a382f;
          background: #5a382f;
          color: #f7f0e7;
          box-sizing: border-box;
          text-decoration: none;
          font-family: var(--font-dm-sans, Arial, sans-serif);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .16em;
          line-height: 1;
          cursor: pointer;
          transition: background .25s ease, color .25s ease, border-color .25s ease;
        }
        .sale-shop-now-right:hover {
          background: transparent;
          color: #5a382f;
          border-color: #5a382f;
        }

        .sale-feature-products {
          display: flex;
          flex-direction: column;
          align-self: stretch;
          min-width: 0;
          width: 100%;
          height: clamp(500px, 38vw, 610px);
          min-height: 0;
          overflow: hidden;
          padding: 0;
          box-sizing: border-box;
        }
        .sale-products-heading {
          display: flex; justify-content: space-between; gap: 12px; padding: 4px 0 16px;
          border-bottom: 1px solid #cfc1b3; color: #8a6557; font-size: 8px; font-weight: 700; letter-spacing: .2em;
        }
        .sale-marquee-viewport { flex: 0 0 auto; width: 100%; overflow: hidden; min-width: 0; padding: 18px 0 12px; box-sizing: border-box; }
        .sale-marquee-track {
          display: flex; align-items: stretch; gap: 18px; width: max-content;
          animation: sale-marquee-left 34s linear infinite;
          will-change: transform;
        }
        .sale-feature-products:hover .sale-marquee-track,
        .sale-feature-products:focus-within .sale-marquee-track { animation-play-state: paused; }
        .sale-marquee-card {
          flex: 0 0 clamp(155px, 17vw, 220px); width: clamp(155px, 17vw, 220px);
          min-width: 0; background: rgba(255,255,255,.38); border: 1px solid rgba(120,82,61,.14);
        }
        .sale-marquee-image { display: block; width: 100%; aspect-ratio: 4 / 5; overflow: hidden; background: #dfd3c5; }
        .sale-marquee-image img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .7s ease; }
        .sale-marquee-card:hover .sale-marquee-image img { transform: scale(1.045); }
        .sale-marquee-info { display: flex; justify-content: space-between; gap: 8px; padding: 12px 11px 14px; }
        .sale-marquee-copy { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-width: 0; }
        .sale-mini-name { color: #38251f; text-decoration: none; font-family: var(--font-cormorant, Georgia, "Times New Roman", serif); font-size: 17px; font-weight: 500; line-height: 1.25; }
        .sale-mini-name:hover { color: #873f35; }
        .sale-mini-brand { color: #927b68; font-size: 7px; font-weight: 600; letter-spacing: .15em; }
        .sale-mini-prices { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; margin-top: 2px; color: #3c2520; font-size: 11px; }
        .sale-mini-prices strong { font-weight: 700; }
        .sale-mini-prices del { color: #9b8b7c; font-size: 9px; }
        .sale-mini-prices span { color: #873f35; font-size: 7px; font-weight: 700; letter-spacing: .04em; }
        .sale-mini-wishlist { align-self: flex-start; flex: 0 0 auto; }
        .sale-mini-wishlist :global(button) { transform: scale(.7); transform-origin: top right; }
        .sale-view-all {
          display: flex; align-items: center; justify-content: space-between; gap: 12px;
          margin-top: 22px; padding: 16px 0 3px; border-top: 1px solid #cfc1b3; color: #783b35; text-decoration: none;
          font-family: var(--font-cormorant, Georgia, "Times New Roman", serif); font-size: 16px; font-weight: 500; letter-spacing: .08em;
        }
        .sale-view-all:hover { color: #38251f; }
        @keyframes sale-marquee-left {
          from { transform: translateX(0); }
          to { transform: translateX(calc(-50% - 9px)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .sale-marquee-track { animation: none; }
        }
        @media (max-width: 900px) {
          .product-section.is-sale-edit { padding: 20px 28px 28px; }
          .sale-feature-layout { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 20px; padding-top: 18px; }
          .sale-feature-image { height: 500px; min-height: 500px; }
          .sale-feature-products { height: 500px; padding: 0; }
          .sale-shop-now-right { margin: auto auto; }
          .sale-marquee-card { flex-basis: 160px; width: 160px; }
          .sale-marquee-track { gap: 13px; }
          .sale-marquee-info { padding: 10px 8px 12px; }
          .sale-mini-wishlist { display: none; }
        }
        @media (max-width: 650px) {
          .product-section.is-sale-edit { padding: 18px 16px 24px; }
          .product-section.is-sale-edit .product-section-header { padding-bottom: 16px; }
          .sale-feature-layout { grid-template-columns: 1fr; gap: 18px; padding-top: 16px; }
          .sale-feature-image { height: 440px; min-height: 440px; }
          .sale-feature-left { width: 100%; }
          .sale-shop-now-right { width: min(100%, 240px); max-width: 240px; margin: 24px auto 0; }
          .sale-feature-products { display: flex; flex-direction: column; height: auto; min-height: 0; padding: 0; }
          .sale-shop-now-right { align-self: center; margin: 24px auto 0; }
          .sale-feature-overlay { left: 20px; bottom: 24px; }
          .sale-feature-overlay h3 { font-size: 44px; }
          .sale-marquee-card { flex-basis: 155px; width: 155px; }
          .sale-marquee-track { gap: 12px; }
        }

        /* =====================================================
           NEW ARRIVALS — DISABLE ALL CARD HOVER VISUALS
           Keep product links and wishlist actions clickable.
        ===================================================== */

        .product-section.is-new-arrivals .product-card,
        .product-section.is-new-arrivals .product-card:hover,
        .product-section.is-new-arrivals .product-card:focus-within {
          transform: none !important;
          filter: none !important;
          box-shadow: none !important;
          background: transparent !important;
          transition: none !important;
        }

        .product-section.is-new-arrivals .product-card .product-image-wrap,
        .product-section.is-new-arrivals .product-card:hover .product-image-wrap,
        .product-section.is-new-arrivals .product-card .product-image-stack,
        .product-section.is-new-arrivals .product-card:hover .product-image-stack {
          transform: none !important;
          filter: none !important;
          background: #49362b !important;
          transition: none !important;
        }

        .product-section.is-new-arrivals .product-card .product-image-stack img,
        .product-section.is-new-arrivals .product-card:hover .product-image-stack img,
        .product-section.is-new-arrivals .product-card:focus-within .product-image-stack img {
          transform: none !important;
          opacity: 1 !important;
          filter: none !important;
          transition: none !important;
        }

        /* Never reveal the alternate image: it can be absent or invalid. */
        .product-section.is-new-arrivals .product-image-secondary {
          display: none !important;
        }

        .product-section.is-new-arrivals .product-image-primary {
          display: block !important;
          transform: none !important;
          opacity: 1 !important;
        }

        .product-section.is-new-arrivals .product-card .product-arrow,
        .product-section.is-new-arrivals .product-card:hover .product-arrow,
        .product-section.is-new-arrivals .product-card:focus-within .product-arrow {
          opacity: 0 !important;
          visibility: hidden !important;
          transform: none !important;
          transition: none !important;
        }

        .product-section.is-new-arrivals .product-card .product-info h3,
        .product-section.is-new-arrivals .product-card:hover .product-info h3,
        .product-section.is-new-arrivals .product-card:focus-within .product-info h3 {
          color: #fff8ef !important;
          transform: none !important;
          transition: none !important;
        }

        .product-section.is-new-arrivals .product-card a,
        .product-section.is-new-arrivals .product-card a:hover,
        .product-section.is-new-arrivals .product-card button,
        .product-section.is-new-arrivals .product-card button:hover {
          transform: none !important;
          filter: none !important;
          transition: none !important;
        }

        .product-section.is-new-arrivals .product-card button:hover {
          box-shadow: none !important;
        }


        /* TRENDING POST SHARE ACTION */
        .instagram-share-button {
          border: 0;
          background: transparent;
          color: #292521;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
        }

        .instagram-share-button:hover,
        .instagram-share-button:focus-visible {
          color: #8b5545;
          outline: none;
        }

        .instagram-share-overlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(25, 20, 17, .58);
          backdrop-filter: blur(5px);
        }

        .instagram-share-modal {
          position: relative;
          width: min(100%, 460px);
          padding: 34px;
          background: #fbf8f3;
          color: #28221e;
          border: 1px solid #e8ded2;
          border-radius: 18px;
          box-shadow: 0 24px 80px rgba(0, 0, 0, .24);
        }

        .instagram-share-close {
          position: absolute;
          top: 15px;
          right: 15px;
          display: inline-flex;
          padding: 5px;
          border: 0;
          background: transparent;
          color: #5f554d;
          cursor: pointer;
        }

        .instagram-share-kicker {
          display: block;
          margin-bottom: 10px;
          color: #a18b76;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .2em;
        }

        .instagram-share-modal h3 {
          margin: 0 0 7px;
          font-size: 28px;
          font-weight: 500;
          letter-spacing: -.04em;
        }

        .instagram-share-modal p {
          margin: 0 0 22px;
          color: #82766c;
          font-size: 13px;
        }

        .instagram-share-link-row {
          display: flex;
          gap: 8px;
          padding: 6px;
          border: 1px solid #e5dbd0;
          border-radius: 10px;
          background: #fff;
        }

        .instagram-share-link-row input {
          width: 100%;
          min-width: 0;
          padding: 0 8px;
          border: 0;
          outline: 0;
          background: transparent;
          color: #675b51;
          font: inherit;
          font-size: 12px;
        }

        .instagram-share-link-row button,
        .instagram-share-native {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          flex-shrink: 0;
          padding: 10px 13px;
          border: 0;
          border-radius: 7px;
          background: #30231e;
          color: #fffaf3;
          font: inherit;
          font-size: 12px;
          cursor: pointer;
        }

        .instagram-share-native {
          width: 100%;
          margin-top: 12px;
          padding: 13px;
          background: #e9ded1;
          color: #30231e;
        }

        @media (max-width: 520px) {
          .instagram-share-modal {
            padding: 28px 20px 22px;
          }

          .instagram-share-modal h3 {
            font-size: 24px;
          }
        }

      `}
      </style>

    </section>
  );
}