"use client";

import Link from "next/link";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@iconify/react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WishlistButton from "@/components/WishlistButton";
import { usePageHeroSettings } from "@/hooks/usePageHeroSettings";

type Category = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  status?: "active" | "inactive";
  featured?: boolean;
  sortOrder?: number;
};

type Product = {
  _id: string;
  name: string;
  slug: string;
  description?: string;

  category:
    | string
    | {
        _id?: string;
        name?: string;
        slug?: string;
      }
    | null;

  price: number;
  compareAtPrice?: number;

  images?: string[];

  sizes?: string[];
  colors?: string[];

  sku?: string;
  stock?: number;

  status?:
    | "active"
    | "draft"
    | "out_of_stock";

  featured?: boolean;
  newArrival?: boolean;
  trending?: boolean;
  sale?: boolean;

  createdAt?: string;
  updatedAt?: string;
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1000&q=85";

type ProductsPageClientProps = {
  initialProducts: Product[];
  initialCategories: Category[];
};

function ProductsPageContent({
  initialProducts,
  initialCategories,
}: ProductsPageClientProps) {
  const hero = usePageHeroSettings("products", {
    desktopImageUrl: "",
    mobileImageUrl: "",
    imageUrl: "",
    altText: "House Of Orive collection",
    eyebrow: "",
    heading: "The Edit",
    description: "Discover our considered collection of modern essentials.",
    buttonText: "",
    buttonLink: "",
  });

  // Use the page-specific mobile asset on small screens.
  // Retain safe fallbacks for older records and one-image configurations.
  const desktopHeroImage =
    hero.desktopImageUrl || hero.imageUrl || hero.mobileImageUrl || "";
  const mobileHeroImage =
    hero.mobileImageUrl || desktopHeroImage;
  const hasHeroImage = Boolean(desktopHeroImage || mobileHeroImage);

  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const searchFromUrl =
    searchParams.get("search") || "";

  const categoryFromUrl =
    searchParams.get("category") || "";

  const sortFromUrl =
    searchParams.get("sort") || "";

  const filterFromUrl =
    searchParams.get("filter") || "all";

  /* Colour stories link here with ?slugs=a,b&collection=Name */
  const slugsFromUrl =
    searchParams.get("slugs") || "";

  const collectionFromUrl =
    searchParams.get("collection") || "";

  const [products] = useState<Product[]>(initialProducts);

  /* The URL query that the shopper dismissed with the chip, if any. */
  const [dismissedCollection, setDismissedCollection] =
    useState("");

  const collection = useMemo(() => {
    if (!slugsFromUrl || dismissedCollection === slugsFromUrl) {
      return null;
    }

    const slugs = slugsFromUrl
      .split(",")
      .map((slug) => slug.trim().toLowerCase())
      .filter(Boolean);

    return slugs.length > 0
      ? { name: collectionFromUrl || "Selected pieces", slugs }
      : null;
  }, [slugsFromUrl, collectionFromUrl, dismissedCollection]);

  const [categories] = useState<Category[]>(initialCategories);

  const [search, setSearch] =
    useState(searchFromUrl);

  const [selectedCategory, setSelectedCategory] =
    useState(categoryFromUrl);

  const [sort, setSort] =
    useState(sortFromUrl || "featured");

  const [productFilter, setProductFilter] =
    useState<"all" | "new-arrivals" | "best-sellers">(
      filterFromUrl === "new-arrivals" ||
      filterFromUrl === "best-sellers"
        ? filterFromUrl
        : "all"
    );

  const [mobileFiltersOpen, setMobileFiltersOpen] =
    useState(false);

  const productAreaRef = useRef<HTMLDivElement | null>(null);

  const filterCloseRef = useRef<HTMLButtonElement | null>(null);

  /*
   * Filter drawer (below 1024px): Escape closes it, the page behind
   * does not scroll, focus moves into the drawer, and it closes
   * automatically if the viewport grows to desktop width.
   */

  useEffect(() => {
    if (!mobileFiltersOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    filterCloseRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileFiltersOpen(false);
    };

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const handleDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileFiltersOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    desktopQuery.addEventListener("change", handleDesktop);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      desktopQuery.removeEventListener("change", handleDesktop);
    };
  }, [mobileFiltersOpen]);

  /*
   * =====================================================
   * SYNC URL SEARCH
   * =====================================================
   */

  useEffect(() => {
    setSearch(searchFromUrl);
  }, [searchFromUrl]);


  useEffect(() => {
    setSelectedCategory(categoryFromUrl);
  }, [categoryFromUrl]);

  useEffect(() => {
    setSort(sortFromUrl || "featured");
  }, [sortFromUrl]);

  useEffect(() => {
    setProductFilter(
      filterFromUrl === "new-arrivals" ||
      filterFromUrl === "best-sellers"
        ? filterFromUrl
        : "all"
    );
  }, [filterFromUrl]);

  // Preserve the normal product-grid scroll for direct page visits.
  // When the user arrived through a Shop submenu, finish at exactly 50vh instead.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      let shouldScrollToHalfViewport = false;

      try {
        shouldScrollToHalfViewport =
          sessionStorage.getItem("house-of-orive:shop-submenu-scroll") === "1";

        if (shouldScrollToHalfViewport) {
          sessionStorage.removeItem("house-of-orive:shop-submenu-scroll");
        }
      } catch {
        // Fall back to the normal product-grid scroll if storage is unavailable.
      }

      if (shouldScrollToHalfViewport) {
        window.scrollTo({
          top: Math.round(window.innerHeight * 0.5),
          behavior: "smooth",
        });
      } else {
        productAreaRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [searchParamsString]);

  /*
   * =====================================================
   * HELPERS
   * =====================================================
   */

  const getCategoryName = (
    category: Product["category"]
  ) => {
    if (!category) {
      return "House of Orive";
    }

    if (typeof category === "string") {
      return category;
    }

    return (
      category.name ||
      "House of Orive"
    );
  };

  const getCategorySlug = (
    category: Product["category"]
  ) => {
    if (!category) {
      return "";
    }

    if (typeof category === "string") {
      return category.toLowerCase();
    }

    return (
      category.slug ||
      category.name?.toLowerCase() ||
      ""
    );
  };

  const formatPrice = (
    price: number
  ) => {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    ).format(price);
  };

  const getDiscount = (
    price: number,
    compareAtPrice?: number
  ) => {
    if (
      !compareAtPrice ||
      compareAtPrice <= price
    ) {
      return 0;
    }

    return Math.round(
      ((compareAtPrice - price) /
        compareAtPrice) *
        100
    );
  };

  /*
   * =====================================================
   * FILTER + SORT
   * =====================================================
   */

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const searchValue =
      search.trim().toLowerCase();

    if (searchValue) {
      result = result.filter((product) => {
        const name =
          product.name?.toLowerCase() || "";

        const description =
          product.description?.toLowerCase() ||
          "";

        const category =
          getCategoryName(
            product.category
          ).toLowerCase();

        const sku =
          product.sku?.toLowerCase() || "";

        return (
          name.includes(searchValue) ||
          description.includes(searchValue) ||
          category.includes(searchValue) ||
          sku.includes(searchValue)
        );
      });
    }

    if (collection) {
      result = result.filter((product) =>
        collection.slugs.includes(
          String(product.slug || "").toLowerCase()
        )
      );
    }

    // Dedicated navbar filters. These are independent of sorting.
    if (productFilter === "new-arrivals") {
      result = result.filter((product) => Boolean(product.newArrival));
    } else if (productFilter === "best-sellers") {
      // The current product model has no bestSeller field, so use
      // the existing trending flag as the Best Sellers signal.
      result = result.filter((product) => Boolean(product.trending));
    }

    if (selectedCategory) {
      result = result.filter(
        (product) => {
          const productCategory =
            getCategorySlug(
              product.category
            );

          return (
            productCategory ===
              selectedCategory.toLowerCase() ||
            product.category ===
              selectedCategory
          );
        }
      );
    }

    /*
     * Only active products should appear
     * on the customer storefront.
     */

    result = result.filter(
      (product) =>
        !product.status ||
        product.status === "active" ||
        product.status ===
          "out_of_stock"
    );

    /*
     * SORTING
     */

    if (sort === "newest") {
      result.sort((a, b) => {
        const aDate = a.createdAt
          ? new Date(a.createdAt).getTime()
          : 0;

        const bDate = b.createdAt
          ? new Date(b.createdAt).getTime()
          : 0;

        return bDate - aDate;
      });
    }

    if (sort === "price-low") {
      result.sort(
        (a, b) =>
          Number(a.price) -
          Number(b.price)
      );
    }

    if (sort === "price-high") {
      result.sort(
        (a, b) =>
          Number(b.price) -
          Number(a.price)
      );
    }

    if (sort === "featured") {
      result.sort(
        (a, b) =>
          Number(Boolean(b.featured)) -
          Number(Boolean(a.featured))
      );
    }

    return result;
  }, [
    products,
    search,
    selectedCategory,
    sort,
    productFilter,
    collection,
  ]);

  /*
   * =====================================================
   * CLEAR FILTERS
   * =====================================================
   */

  const clearCollection = () => {
    setDismissedCollection(slugsFromUrl);

    const params = new URLSearchParams(window.location.search);
    params.delete("slugs");
    params.delete("collection");
    const query = params.toString();

    window.history.replaceState(
      null,
      "",
      query ? `/products?${query}` : "/products"
    );
  };

  const clearFilters = () => {
    setDismissedCollection(slugsFromUrl);
    setSearch("");
    setSelectedCategory("");
    setSort("featured");
    setProductFilter("all");

    window.history.replaceState(
      null,
      "",
      "/products"
    );
  };

  /*
   * =====================================================
   * UPDATE SEARCH
   * =====================================================
   */

  const handleSearchChange = (
    value: string
  ) => {
    setSearch(value);

    const params =
      new URLSearchParams(
        window.location.search
      );

    if (value.trim()) {
      params.set(
        "search",
        value.trim()
      );
    } else {
      params.delete("search");
    }

    const query =
      params.toString();

    window.history.replaceState(
      null,
      "",
      query
        ? `/products?${query}`
        : "/products"
    );
  };

  /*
   * =====================================================
   * CATEGORY CHANGE
   * =====================================================
   */

  const handleCategoryChange = (
    value: string
  ) => {
    setSelectedCategory(value);

    const params =
      new URLSearchParams(
        window.location.search
      );

    if (value) {
      params.set(
        "category",
        value
      );
    } else {
      params.delete("category");
    }

    const query =
      params.toString();

    window.history.replaceState(
      null,
      "",
      query
        ? `/products?${query}`
        : "/products"
    );
  };

  const handleProductFilterChange = (
    value: "all" | "new-arrivals" | "best-sellers"
  ) => {
    setProductFilter(value);

    const params = new URLSearchParams(window.location.search);

    if (value === "all") {
      params.delete("filter");
    } else {
      params.set("filter", value);
    }

    const query = params.toString();

    // replaceState updates the URL without a navigation or scroll-to-top.
    window.history.replaceState(
      null,
      "",
      query ? `/products?${query}` : "/products"
    );

    window.requestAnimationFrame(() => {
      productAreaRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  return (
    <>
      <Navbar />

      <main className="products-page">

        {/* =================================================
            HERO
        ================================================= */}

        <section className="products-hero">

          {hasHeroImage && (
            <>
              {/* MOBILE HERO IMAGE */}
              <div className="hero-image block md:hidden">
                <img
                  src={mobileHeroImage}
                  alt={hero.altText || "House Of Orive collection"}
                  fetchPriority="high"
                  loading="eager"
                  draggable={false}
                />
              </div>

              {/* DESKTOP HERO IMAGE */}
              <div className="hero-image hidden md:block">
                <img
                  src={desktopHeroImage}
                  alt={hero.altText || "House Of Orive collection"}
                  fetchPriority="high"
                  loading="eager"
                  draggable={false}
                />
              </div>
            </>
          )}

          {hasHeroImage && <div className="hero-overlay" />}

          <div className="hero-content">

            <span>
              {hero.eyebrow || ""}
            </span>

          

            

            {hero.buttonText && hero.buttonLink && (
              <Link href={hero.buttonLink} className="products-hero-button">
                {hero.buttonText}
                <Icon icon="solar:arrow-right-up-linear" width={17} height={17} />
              </Link>
            )}

          </div>

          <div className="hero-number">
           
          </div>

        </section>

        {/* =================================================
            CONTENT
        ================================================= */}

        <section className="products-content">

          <div className="products-heading">

            <div>
              <span>
                EXPLORE
              </span>

              <h1>
                {collection
                  ? collection.name
                  : productFilter === "new-arrivals"
                  ? "New Arrivals"
                  : productFilter === "best-sellers"
                  ? "Best Sellers"
                  : "All Pieces"}
              </h1>

              {collection ? (
                <button
                  type="button"
                  className="products-collection-chip"
                  onClick={clearCollection}
                  aria-label={`Clear ${collection.name} and show all pieces`}
                >
                  {collection.name}
                  <Icon icon="solar:close-circle-linear" width={16} height={16} aria-hidden="true" />
                </button>
              ) : null}
            </div>

          </div>

          <div className="product-filter-tabs" aria-label="Product collection">
            <button
              type="button"
              className={productFilter === "all" ? "active" : ""}
              aria-pressed={productFilter === "all"}
              onClick={() => handleProductFilterChange("all")}
            >
              All Products
            </button>
            <button
              type="button"
              className={productFilter === "new-arrivals" ? "active" : ""}
              aria-pressed={productFilter === "new-arrivals"}
              onClick={() => handleProductFilterChange("new-arrivals")}
            >
              New Arrivals
            </button>
            <button
              type="button"
              className={productFilter === "best-sellers" ? "active" : ""}
              aria-pressed={productFilter === "best-sellers"}
              onClick={() => handleProductFilterChange("best-sellers")}
            >
              Best Sellers
            </button>
          </div>

          {/* =================================================
              MOBILE FILTER BUTTON
          ================================================= */}

          <button
            type="button"
            className="mobile-filter-button"
            aria-expanded={mobileFiltersOpen}
            aria-controls="product-filters"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <Icon
              icon="solar:filter-linear"
              width={17}
              height={17}
            />

            Filter

            <span>
              {selectedCategory ||
              search
                ? "Active"
                : ""}
            </span>
          </button>

          <div
            className={
              mobileFiltersOpen
                ? "products-layout mobile-open"
                : "products-layout"
            }
          >

            {/* =================================================
                FILTER SIDEBAR
            ================================================= */}

            {mobileFiltersOpen && (
              <div
                className="filters-backdrop"
                aria-hidden="true"
                onClick={() => setMobileFiltersOpen(false)}
              />
            )}

            <aside
              id="product-filters"
              className="filters"
              {...(mobileFiltersOpen
                ? {
                    role: "dialog",
                    "aria-modal": true,
                    "aria-label": "Filter products",
                  }
                : {})}
            >

              <div className="filter-header">

                <span>
                  FILTER
                </span>

                <button
                  type="button"
                  onClick={
                    clearFilters
                  }
                >
                  Clear
                </button>

                <button
                  type="button"
                  ref={filterCloseRef}
                  className="filter-close"
                  aria-label="Close filters"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  <Icon icon="solar:close-circle-linear" width={22} height={22} />
                </button>

              </div>

              {/* SEARCH */}

              <div className="filter-block">

                <label>
                  SEARCH
                </label>

                <div className="filter-search">

                  <Icon
                    icon="solar:magnifer-linear"
                    width={17}
                    height={17}
                  />

                  <input
                    type="text"
                    value={search}
                    placeholder="Search pieces"
                    onChange={(event) =>
                      handleSearchChange(
                        event.target.value
                      )
                    }
                  />

                  {search && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() =>
                        handleSearchChange(
                          ""
                        )
                      }
                    >
                      <Icon
                        icon="solar:close-circle-linear"
                        width={16}
                        height={16}
                      />
                    </button>
                  )}

                </div>

              </div>

              {/* CATEGORIES */}

              <div className="filter-block">

                <label>
                  CATEGORY
                </label>

                <div className="category-filter">

                  <button
                    type="button"
                    className={
                      !selectedCategory
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      handleCategoryChange(
                        ""
                      )
                    }
                  >
                    <span>
                      All Pieces
                    </span>

                    <small>
                      {products.length}
                    </small>
                  </button>

                  {categories.map(
                    (category) => (
                      <button
                        key={
                          category._id
                        }
                        type="button"
                        className={
                          selectedCategory ===
                          category.slug
                            ? "active"
                            : ""
                        }
                        onClick={() =>
                          handleCategoryChange(
                            category.slug
                          )
                        }
                      >
                        <span>
                          {
                            category.name
                          }
                        </span>

                        <Icon
                          icon="solar:arrow-right-linear"
                          width={14}
                          height={14}
                        />
                      </button>
                    )
                  )}

                </div>

              </div>

              {/* SORT */}

              <div className="filter-block">

                <label>
                  SORT BY
                </label>

                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(
                      event.target.value
                    )
                  }
                >
                  <option value="featured">
                    Featured
                  </option>

                  <option value="newest">
                    Newest
                  </option>

                  <option value="price-low">
                    Price: Low to High
                  </option>

                  <option value="price-high">
                    Price: High to Low
                  </option>
                </select>

              </div>

              <div className="filters-drawer-footer">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Show {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "piece" : "pieces"}
                </button>
              </div>

            </aside>

            {/* =================================================
                PRODUCT AREA
            ================================================= */}

            <div className="product-area" ref={productAreaRef}>
              <div className="product-toolbar">

                <span aria-live="polite">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length ===
                  1
                    ? "piece"
                    : "pieces"}
                </span>

                {(search ||
                  selectedCategory) && (
                  <button
                    type="button"
                    onClick={
                      clearFilters
                    }
                  >
                    Clear filters
                  </button>
                )}

              </div>

              {filteredProducts.length > 0 ? (

                <div className="products-grid">

                  {filteredProducts.map(
                    (product) => {

                      const image =
                        product.images?.[0] ||
                        FALLBACK_IMAGE;

                      const discount =
                        getDiscount(
                          product.price,
                          product.compareAtPrice
                        );

                      const outOfStock =
                        product.stock === 0 ||
                        product.status ===
                          "out_of_stock";

                      return (
                        <article
                          className="product-card"
                          key={
                            product._id
                          }
                        >

                          <Link
                            href={`/products/${product.slug}`}
                            className="product-image-wrap"
                          >

                            <img
                              src={image}
                              alt={
                                product.name
                              }
                              className="product-image"
                              loading="lazy"
                              onError={(
                                event
                              ) => {
                                event.currentTarget.src =
                                  FALLBACK_IMAGE;
                              }}
                            />

                            {/* WISHLIST */}

                            <WishlistButton
                              productId={
                                product._id
                              }
                              placement="right"
                            />

                            {/* BADGES */}

                            <div className="product-badges">

                              {product.newArrival && (
                                <span>
                                  New
                                </span>
                              )}

                              {discount > 0 && (
                                <span className="sale">
                                  -{discount}%
                                </span>
                              )}

                            </div>

                            {/* STOCK */}

                            {outOfStock && (
                              <div className="stock-overlay">
                                <span>
                                  Out of Stock
                                </span>
                              </div>
                            )}

                            {/* VIEW */}

                            <div className="view-product">

                              <span>
                                View Piece
                              </span>

                              <Icon
                                icon="solar:arrow-up-right-linear"
                                width={17}
                                height={17}
                              />

                            </div>

                          </Link>

                          {/* PRODUCT INFO */}

                          <div className="product-info">

                            <span className="product-category">
                              {getCategoryName(
                                product.category
                              )}
                            </span>

                            <Link
                              href={`/products/${product.slug}`}
                              className="product-name"
                            >
                              {
                                product.name
                              }
                            </Link>

                            <div className="price-row">

                              <strong>
                                {formatPrice(
                                  product.price
                                )}
                              </strong>

                              {product.compareAtPrice &&
                                product.compareAtPrice >
                                  product.price && (
                                  <span>
                                    {formatPrice(
                                      product.compareAtPrice
                                    )}
                                  </span>
                                )}

                            </div>

                          </div>

                        </article>
                      );
                    }
                  )}

                </div>

              ) : (

                <div className="empty-products">

                  <span>
                    00
                  </span>

                  <small>
                    HOUSE OF ORIVE
                  </small>

                  <h2>
                    No pieces found.
                  </h2>

                  <p>
                    We couldn't find anything
                    matching your current
                    selection.
                  </p>

                  <button
                    type="button"
                    onClick={
                      clearFilters
                    }
                  >
                    View All Pieces
                  </button>

                </div>

              )}

            </div>

          </div>

        </section>

       
      </main>

      <Footer />

      <style jsx>
        {productsStyles}
      </style>

    </>
  );
}

/*
=========================================================
STYLES
=========================================================
*/

const productsStyles = `
  .products-page {
    width: 100%;
    background: #FAF8F5;
    color: #111111;
  }

  /* =====================================================
     HERO
  ===================================================== */

  .products-hero {
    position: relative;
    height: 60svh;
    min-height: 300px;
    max-height: 480px;
    overflow: hidden;
    display: flex;
    align-items: center;
    background: #111111;
  }

  @media (min-width: 768px) {
    .products-hero {
      height: calc(100svh - 76px);
      min-height: 320px;
      max-height: none;
    }
  }

  .hero-image {
    position: absolute;
    inset: 0;
  }

  .hero-image img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    filter: none;
  }

  .hero-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.10);
  }

  .hero-content {
    position: relative;
    z-index: 2;
    width: 100%;
    max-width: 1600px;
    margin: auto;
    padding: 128px 42px;
  }

  .hero-content > span {
    color: rgba(255,255,255,.65);
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .24em;
  }

  .hero-content h1 {
    margin: 18px 0 0;
    color: #ffffff;
    font-family: var(--font-bodoni);
    font-size: clamp(72px, 11vw, 140px);
    font-weight: 500;
    line-height: .88;
    letter-spacing: -.045em;
  }

  .hero-content p {
    max-width: 580px;
    margin: 32px 0 0;
    color: rgba(255,255,255,.75);
    font-family: var(--font-dm-sans);
    font-size: 14px;
    line-height: 1.75;
  }

  .products-hero-button {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    margin-top: 32px;
    border: 1px solid rgba(255,255,255,.6);
    padding: 13px 24px;
    color: #fff;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: .2em;
    text-transform: uppercase;
    transition: background .25s ease, color .25s ease;
  }

  .products-hero-button:hover {
    background: #fff;
    color: #111;
  }

  .hero-number {
    position: absolute;
    right: 42px;
    bottom: 58px;
    z-index: 3;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 7px;
    color: rgba(255,255,255,.55);
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .2em;
  }

  .hero-number strong {
    color: #ffffff;
    font-family: var(--font-bodoni);
    font-size: 27px;
    font-weight: 500;
    letter-spacing: 0;
  }

  /* =====================================================
     CONTENT
  ===================================================== */

  .products-content {
    max-width: 1440px;
    margin: auto;
    padding: 100px 42px 120px;
  }

  .products-collection-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    margin-top: 12px;
    padding: 0 16px;
    border: 1px solid #d8cfc4;
    border-radius: 999px;
    background: #fff;
    color: #1d1814;
    font-size: 12px;
    cursor: pointer;
  }

  .products-collection-chip:hover {
    border-color: #1d1814;
  }

  .products-heading {
    margin-bottom: 48px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 30px;
  }

  .products-heading > div:first-child > span {
    color: #999999;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .2em;
  }

  .products-heading h1 {
    margin: 12px 0 0;
    font-family: var(--font-bodoni);
    font-size: 55px;
    font-weight: 500;
    line-height: .86;
    letter-spacing: -.045em;
  }

  .heading-count {
    display: flex;
    align-items: baseline;
    gap: 8px;
  }

  .heading-count strong {
    font-family: var(--font-bodoni);
    font-size: 28px;
    font-weight: 500;
  }

  .heading-count span {
    color: #999999;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .15em;
  }

  /* =====================================================
     LAYOUT
  ===================================================== */

  .products-layout {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr);
    gap: 50px;
    align-items: start;
  }

  .filters {
    position: sticky;
    top: 110px;
  }

  /* =====================================================
   FILTER SIDEBAR — UPDATED FONT SIZES
===================================================== */

.filter-header {
  padding-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #dededb;
}

.filter-header > span {
  font-family: var(--font-dm-sans);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .14em;
}

.filter-header button {
  border: 0;
  padding: 0;
  background: transparent;
  color: #777777;
  font-family: var(--font-dm-sans);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .06em;
  cursor: pointer;
  text-transform: uppercase;
}

.filter-block {
  padding: 27px 0;
  border-bottom: 1px solid #e8e8e5;
}

.filter-block > label {
  display: block;
  margin-bottom: 15px;
  color: #999999;
  font-family: var(--font-dm-sans);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .15em;
}

/* SEARCH */

.filter-search {
  height: 48px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 13px;
  border: 1px solid #dededb;
}

.filter-search svg {
  flex-shrink: 0;
  color: #777777;
}

.filter-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #111111;
  font-family: var(--font-dm-sans);
  font-size: 12px;
}

.filter-search input::placeholder {
  color: #999999;
  opacity: 1;
}

.filter-search button {
  border: 0;
  padding: 0;
  background: transparent;
  color: #777777;
  cursor: pointer;
}

/* CATEGORY */

.category-filter {
  display: flex;
  flex-direction: column;
}

.category-filter button {
  min-height: 52px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 0;
  border-bottom: 1px solid #eeeeec;
  background: transparent;
  color: #666666;
  font-family: var(--font-dm-sans);
  font-size: 11px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition:
    color .2s ease,
    padding .2s ease;
}

.category-filter button:hover,
.category-filter button.active {
  color: #111111;
}

.category-filter button.active span {
  font-weight: 700;
}

.category-filter button small {
  color: #999999;
  font-family: var(--font-dm-sans);
  font-size: 11px;
}

.category-filter button svg {
  opacity: 0;
  transition: opacity .2s ease;
}

.category-filter button:hover svg,
.category-filter button.active svg {
  opacity: 1;
}

/* SORT */

.filter-block select {
  width: 100%;
  height: 46px;
  padding: 0 12px;
  border: 1px solid #dededb;
  outline: 0;
  background: #FAF8F5;
  color: #333333;
  font-family: var(--font-dm-sans);
  font-size: 11px;
  cursor: pointer;
}
  .product-filter-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin: -12px 0 30px;
  }

  .product-filter-tabs button {
    min-height: 38px;
    padding: 0 17px;
    border: 1px solid #dededb;
    background: transparent;
    color: #666666;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .1em;
    text-transform: uppercase;
    cursor: pointer;
    transition: background .2s ease, color .2s ease, border-color .2s ease;
  }

  .product-filter-tabs button:hover,
  .product-filter-tabs button.active {
    border-color: #111111;
    background: #111111;
    color: #ffffff;
  }

  /* =====================================================
     MOBILE FILTER BUTTON
  ===================================================== */

  .mobile-filter-button,
  .filter-close,
  .filters-drawer-footer,
  .filters-backdrop {
    display: none;
  }

  /* =====================================================
     PRODUCT AREA
  ===================================================== */

  .product-area {
    min-width: 0;
    scroll-margin-top: 105px;
  }

  .active-filter-heading {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    padding: 0 0 22px;
    margin-bottom: 14px;
    border-bottom: 1px solid #dededb;
  }

  .active-filter-heading > div > span {
    color: #999999;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .16em;
  }

  .active-filter-heading h3 {
    margin: 8px 0 0;
    color: #111111;
    font-family: var(--font-bodoni);
    font-size: clamp(30px, 4vw, 46px);
    font-weight: 500;
    line-height: 1;
  }

  .active-filter-count {
    color: #777777;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .12em;
    white-space: nowrap;
  }

  .product-toolbar {
    min-height: 38px;
    margin-bottom: 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .product-toolbar > span {
    color: #888888;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: .08em;
    text-transform: uppercase;
  }

  .product-toolbar button {
    border: 0;
    padding: 0;
    background: transparent;
    color: #111111;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .08em;
    text-transform: uppercase;
    cursor: pointer;
  }

  /* =====================================================
     PRODUCT GRID
  ===================================================== */

  .products-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 38px 18px;
  }

  .product-card {
    min-width: 0;
  }

  .product-image-wrap {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: .76;
    overflow: hidden;
    background: #f1f1ef;
    text-decoration: none;
  }

  .product-image {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    transition:
      transform .75s
      cubic-bezier(.22, 1, .36, 1);
  }

  .product-card:hover .product-image {
    transform: scale(1.045);
  }

  .product-badges {
    position: absolute;
    top: 12px;
    left: 12px;
    z-index: 10;
    display: flex;
    gap: 5px;
  }

  .product-badges span {
    padding: 7px 8px;
    background: #FAF8F5;
    color: #111111;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .1em;
    text-transform: uppercase;
  }

  .product-badges .sale {
    background: #111111;
    color: #ffffff;
  }

  .stock-overlay {
    position: absolute;
    inset: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255,255,255,.42);
  }

  .stock-overlay span {
    padding: 9px 12px;
    background: #111111;
    color: #ffffff;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .12em;
    text-transform: uppercase;
  }

  .view-product {
    position: absolute;
    left: 12px;
    right: 12px;
    bottom: 12px;
    z-index: 8;
    min-height: 43px;
    padding: 0 13px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(17,17,17,.94);
    color: #ffffff;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .11em;
    text-transform: uppercase;
    opacity: 0;
    transform: translateY(8px);
    transition:
      opacity .25s ease,
      transform .25s ease;
  }

  .product-card:hover .view-product {
    opacity: 1;
    transform: translateY(0);
  }

  .product-info {
    padding-top: 14px;
  }

  .product-category {
    display: block;
    margin-bottom: 7px;
    color: #999999;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .15em;
    text-transform: uppercase;
  }

  .product-name {
    display: block;
    color: #111111;
    text-decoration: none;
    font-family: var(--font-bodoni);
    font-size: 21px;
    font-weight: 500;
    line-height: 1.05;
  }

  .price-row {
    margin-top: 8px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .price-row strong {
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
  }

  .price-row span {
    color: #999999;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    text-decoration: line-through;
  }

  /* =====================================================
     EMPTY
  ===================================================== */

  .empty-products {
    min-height: 460px;
    padding: 60px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    border-top: 1px solid #eeeeec;
    border-bottom: 1px solid #eeeeec;
  }

  .empty-products > span {
    color: #ddddda;
    font-family: var(--font-bodoni);
    font-size: 105px;
    line-height: .75;
  }

  .empty-products small {
    margin-top: 20px;
    color: #999999;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .2em;
  }

  .empty-products h2 {
    margin: 17px 0 0;
    font-family: var(--font-bodoni);
    font-size: 45px;
    font-weight: 500;
  }

  .empty-products p {
    max-width: 390px;
    color: #777777;
    font-family: var(--font-dm-sans);
    font-size: 12px;
    line-height: 1.7;
  }

  .empty-products button {
    margin-top: 12px;
    padding: 13px 18px;
    border: 0;
    background: #111111;
    color: #ffffff;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .12em;
    text-transform: uppercase;
    cursor: pointer;
  }

  /* =====================================================
     SKELETON
  ===================================================== */

  .product-skeleton {
    min-width: 0;
  }

  .skeleton-image {
    width: 100%;
    aspect-ratio: .76;
    background:
      linear-gradient(
        90deg,
        #eeeeec 25%,
        #f8f8f6 50%,
        #eeeeec 75%
      );
    background-size: 200% 100%;
    animation: skeleton 1.4s infinite;
  }

  .skeleton-line {
    height: 10px;
    margin-top: 13px;
    background: #eeeeec;
  }

  .skeleton-line.large {
    width: 70%;
  }

  .skeleton-line.small {
    width: 35%;
    margin-top: 8px;
  }

  @keyframes skeleton {
    from {
      background-position: 200% 0;
    }

    to {
      background-position: -200% 0;
    }
  }

  /* =====================================================
     CLOSING
  ===================================================== */

  .products-closing {
    max-width: 1440px;
    margin: auto;
    padding: 0 42px 120px;
    display: grid;
    grid-template-columns: .9fr 1.1fr;
  }

  .closing-copy {
    min-height: 600px;
    padding: 70px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    background: #f5f5f2;
  }

  .closing-copy > span {
    color: #999999;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .2em;
  }

  .closing-copy h2 {
    margin: 22px 0 0;
    font-family: var(--font-bodoni);
    font-size: clamp(58px, 6vw, 90px);
    font-weight: 500;
    line-height: .78;
    letter-spacing: -.055em;
  }

  .closing-copy p {
    max-width: 390px;
    margin: 30px 0 0;
    color: #686868;
    font-family: var(--font-dm-sans);
    font-size: 12px;
    line-height: 1.8;
  }

  .closing-copy a {
    margin-top: 34px;
    display: inline-flex;
    align-items: center;
    gap: 14px;
    color: #111111;
    text-decoration: none;
    font-family: var(--font-dm-sans);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: .13em;
    text-transform: uppercase;
  }

  .closing-image {
    min-height: 600px;
    overflow: hidden;
  }

  .closing-image img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    filter: grayscale(100%);
  }

  /* =====================================================
     ERROR STATE
  ===================================================== */

  .products-state {
    min-height: 65vh;
    padding: 80px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .products-state > span {
    width: 75px;
    height: 75px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #dddddd;
    border-radius: 50%;
    font-family: var(--font-bodoni);
    font-size: 42px;
  }

  .products-state small {
    margin-top: 25px;
    color: #999999;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .2em;
  }

  .products-state h1 {
    margin: 18px 0 0;
    font-family: var(--font-bodoni);
    font-size: 48px;
    font-weight: 500;
  }

  .products-state p {
    max-width: 390px;
    color: #777777;
    font-family: var(--font-dm-sans);
    font-size: 12px;
    line-height: 1.7;
  }

  .products-state button {
    margin-top: 18px;
    min-height: 42px;
    padding: 0 17px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 0;
    background: #111111;
    color: #ffffff;
    font-family: var(--font-dm-sans);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .12em;
    text-transform: uppercase;
    cursor: pointer;
  }

  /* =====================================================
     RESPONSIVE
  ===================================================== */

  @media (max-width: 1100px) {

    .hero-content,
    .products-content,
    .products-closing {
      padding-left: 28px;
      padding-right: 28px;
    }

    .products-layout {
      grid-template-columns: 190px minmax(0, 1fr);
      gap: 30px;
    }

    .products-grid {
      grid-template-columns:
        repeat(2, minmax(0, 1fr));
    }
  }


  /* =====================================================
     FILTER DRAWER (below 1024px)
  ===================================================== */

  @media (max-width: 1023px) {

    .products-layout {
      display: block;
    }

    .mobile-filter-button {
      width: 100%;
      min-height: 48px;
      margin-bottom: 18px;
      padding: 0 16px;
      display: flex;
      align-items: center;
      gap: 10px;
      border: 1px solid #dededb;
      background: #FAF8F5;
      color: #111111;
      font-family: var(--font-dm-sans);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: .12em;
      text-transform: uppercase;
      cursor: pointer;
    }

    .mobile-filter-button span {
      margin-left: auto;
      color: #888888;
      font-size: 11px;
    }

    .filters-backdrop {
      display: block;
      position: fixed;
      inset: 0;
      z-index: 1100;
      background: rgba(17, 17, 17, .45);
    }

    .filters {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      z-index: 1101;
      width: min(88vw, 380px);
      display: flex;
      flex-direction: column;
      padding: 18px 20px 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      background: #FAF8F5;
      box-shadow: -12px 0 40px rgba(0, 0, 0, .18);
      transform: translateX(100%);
      visibility: hidden;
      transition: transform .3s ease, visibility 0s linear .3s;
    }

    .products-layout.mobile-open .filters {
      transform: translateX(0);
      visibility: visible;
      transition: transform .3s ease, visibility 0s;
    }

    .filter-header {
      gap: 8px;
    }

    .filter-header > span {
      margin-right: auto;
    }

    .filter-header button {
      min-height: 44px;
      padding: 0 8px;
    }

    .filter-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      color: #111111 !important;
    }

    .filters-drawer-footer {
      display: block;
      position: sticky;
      bottom: 0;
      margin-top: auto;
      padding: 16px 0 20px;
      background: #FAF8F5;
    }

    .filters-drawer-footer button {
      width: 100%;
      min-height: 50px;
      border: 0;
      background: #111111;
      color: #ffffff;
      font-family: var(--font-dm-sans);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: .14em;
      text-transform: uppercase;
      cursor: pointer;
    }
  }

  @media (max-width: 700px) {

    .products-hero {
      height: 60svh;
      min-height: 300px;
      max-height: 480px;
    }

    .hero-content {
      padding:
        55px 20px 40px;
    }

    .hero-content h1 {
      font-size: 76px;
    }

    .hero-content p {
      max-width: 330px;
      font-size: 12px;
    }

    .products-hero-button {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    margin-top: 32px;
    border: 1px solid rgba(255,255,255,.6);
    padding: 13px 24px;
    color: #fff;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: .2em;
    text-transform: uppercase;
    transition: background .25s ease, color .25s ease;
  }

  .products-hero-button:hover {
    background: #fff;
    color: #111;
  }

  .hero-number {
      display: none;
    }

    .products-content {
      padding:
        65px 16px 80px;
    }

    .products-heading {
      margin-bottom: 28px;
    }

    .products-heading h1 {
      font-size: 43px;
    }

    .product-toolbar {
      margin-bottom: 14px;
    }

    .products-grid {
      grid-template-columns:
        repeat(2, minmax(0, 1fr));
      gap: 30px 10px;
    }

    .product-image-wrap {
      aspect-ratio: .73;
    }

    .product-badges {
      top: 7px;
      left: 7px;
    }

    .product-badges span {
      padding: 6px;
      font-size: 11px;
    }

    .view-product {
      left: 7px;
      right: 7px;
      bottom: 7px;
      min-height: 34px;
      padding: 0 8px;
      font-size: 11px;
      opacity: 1;
      transform: none;
    }

    .product-info {
      padding-top: 10px;
    }

    .product-category {
      font-size: 11px;
    }

    .product-name {
      font-size: 17px;
    }

    .price-row {
      margin-top: 6px;
    }

    .price-row strong {
      font-size: 11px;
    }

    .price-row span {
      font-size: 11px;
    }

    .products-closing {
      padding:
        0 16px 80px;
      display: flex;
      flex-direction: column-reverse;
    }

    .closing-copy {
      min-height: 470px;
      padding: 45px 30px;
    }

    .closing-image {
      min-height: 430px;
    }
  }

  @media (max-width: 390px) {

    .hero-content h1 {
      font-size: 65px;
    }

    .products-heading h1 {
      font-size: 39px;
    }

    .product-name {
      font-size: 15px;
    }

    .closing-copy h2 {
      font-size: 56px;
    }
  }

  @media (prefers-reduced-motion: reduce) {

    .product-image,
    .view-product,
    .skeleton-image {
      animation: none !important;
      transition: none !important;
    }
  }

  @media (max-width: 640px) {
    .products-hero {
      height: 60svh;
      min-height: 300px;
      max-height: 480px;
    }

    .hero-content {
      padding: 100px 24px;
    }

    .hero-number {
      right: 24px;
      bottom: 28px;
    }
  }

`;

export default function ProductsPageClient({
  initialProducts,
  initialCategories,
}: ProductsPageClientProps) {
  return (
    <Suspense fallback={null}>
      <ProductsPageContent
        initialProducts={initialProducts}
        initialCategories={initialCategories}
      />
    </Suspense>
  );
}