"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from "@/components/CartContext";
import WishlistButton from "@/components/WishlistButton";
import Accordion, { type AccordionItem } from "@/components/pdp/Accordion";
import Gallery from "@/components/pdp/Gallery";
import PincodeCheck from "@/components/pdp/PincodeCheck";
import StickyBar from "@/components/pdp/StickyBar";
import {
  type RelatedCard,
  DetailsBand,
  HowToWear,
  RelatedProducts,
  Reviews,
} from "@/components/pdp/ProductStory";
import "@/components/pdp/pdp.css";
import sizeGuideImage from "@/assets/size-guide.png";
import { toCartProduct } from "@/lib/cartProduct";
import { getCloudinaryImageUrl } from "@/lib/cloudinary";
import { formatPrice, getDiscountPercent } from "@/lib/pricing";
import type { ProductPageContent } from "@/lib/productContent";
import { useLoginGate } from "@/lib/useLoginGate";

type Category = {
  _id: string;
  name: string;
  slug: string;
};

type Product = ProductPageContent & {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: Category | null;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  sizes: string[];
  colors: string[];
  sku: string;
  stock: number;
  lowStockThreshold: number;
  status: "active" | "draft" | "out_of_stock";
  featured: boolean;
  newArrival: boolean;
};


export type RelatedProduct = RelatedCard;

type ProductDetailsClientProps = {
  initialProduct: Product;
  related?: RelatedProduct[];
};

const DELIVERY_COPY =
  "Carefully packed and delivered to your doorstep. Exchanges are available on eligible items under our exchange policy. Returns are not available.";

/* The pincode box is UI only until a delivery estimate service exists. */
const PINCODE_CHECK_ENABLED =
  process.env.NEXT_PUBLIC_PINCODE_CHECK === "true";

function plainText(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/[ \t]+/g, " ").trim();
}

/* First sentence of the description, used as the one-line summary. */
function firstSentence(description: string): string {
  const text = plainText(description).replace(/\s+/g, " ");
  const match = text.match(/^.+?[.!?](?=\s|$)/);
  return (match ? match[0] : text).slice(0, 160);
}

function toParagraphs(description: string): string[] {
  return plainText(description)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function ProductDetailsClient({
  initialProduct,
  related = [],
}: ProductDetailsClientProps) {
  const router = useRouter();

  const { addToCart } = useCart();

  const [product] = useState<Product | null>(initialProduct);

  const [loading] = useState(false);
  const [error] = useState("");

  const [quantity, setQuantity] = useState(1);

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState(initialProduct.colors?.[0] || "");


  const [added, setAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    if (!sizeGuideOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSizeGuideOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sizeGuideOpen]);

  /*
  |--------------------------------------------------------------------------
  | PRICE CALCULATIONS
  |--------------------------------------------------------------------------
  */

  const discountedPrice = Number(
    product?.price || 0
  );

  const oldPrice = Number(
    product?.compareAtPrice || 0
  );

  const discountPercentage = getDiscountPercent(
    discountedPrice,
    oldPrice
  );

  /*
  |--------------------------------------------------------------------------
  | STOCK
  |--------------------------------------------------------------------------
  */

  const isOutOfStock =
    !product ||
    product.stock <= 0 ||
    product.status === "out_of_stock";

  const maxQuantity = product?.stock || 1;

  /*
  |--------------------------------------------------------------------------
  | CART PRODUCT
  |--------------------------------------------------------------------------
  */

  const cartProduct = product ? toCartProduct(product) : null;

  /*
  |--------------------------------------------------------------------------
  | ADD TO CART
  |--------------------------------------------------------------------------
  */

  const ensureLoggedIn = useLoginGate();

  /*
  |--------------------------------------------------------------------------
  | STICKY INFO PANEL
  |--------------------------------------------------------------------------
  | When the panel is taller than the window, stick it by its bottom edge
  | so every part of it can still be reached while the gallery scrolls.
  */

  const infoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const info = infoRef.current;
    if (!info) return;

    const update = () => {
      const top = Math.min(100, window.innerHeight - info.offsetHeight - 24);
      info.style.setProperty("--pdp-sticky-top", `${top}px`);
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(info);
    window.addEventListener("resize", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  /* No size is preselected: an unchosen size must block the order. */
  const sizeMissing = (initialProduct.sizes?.length ?? 0) > 0 && !selectedSize;

  /* Phone sticky bar with no size: take the shopper to the size picker. */
  const sizeRowRef = useRef<HTMLDivElement | null>(null);
  const pulseTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(pulseTimer.current), []);

  const goToSizePicker = () => {
    const row = sizeRowRef.current;
    if (!row) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    row.querySelector<HTMLButtonElement>(".pdp-sizes button")?.focus({ preventScroll: true });

    /* Restart the pulse even if it is already running. */
    row.classList.remove("is-pulsing");
    void row.offsetWidth;
    row.classList.add("is-pulsing");
    window.clearTimeout(pulseTimer.current);
    pulseTimer.current = window.setTimeout(() => {
      row.classList.remove("is-pulsing");
    }, 1500);
  };

  const handleAddToCart = () => {
    if (!cartProduct || isOutOfStock || sizeMissing) {
      return;
    }

    if (!ensureLoggedIn()) {
      return;
    }

    addToCart(
      cartProduct,
      quantity,
      selectedSize,
      selectedColor
    );

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 1800);
  };

  /*
  |--------------------------------------------------------------------------
  | BUY NOW
  |--------------------------------------------------------------------------
  */

  const handleBuyNow = () => {
    if (!cartProduct || isOutOfStock || sizeMissing) {
      return;
    }

    if (!ensureLoggedIn()) {
      return;
    }

    addToCart(
      cartProduct,
      quantity,
      selectedSize,
      selectedColor
    );

    router.push("/checkout");
  };

  /*
  |--------------------------------------------------------------------------
  | QUANTITY
  |--------------------------------------------------------------------------
  */

  const increaseQuantity = () => {
    setQuantity((previous) =>
      Math.min(previous + 1, maxQuantity)
    );
  };

  const decreaseQuantity = () => {
    setQuantity((previous) =>
      Math.max(1, previous - 1)
    );
  };

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <>
        <Navbar />

        <main
          style={{
            minHeight: "70vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#fff",
            padding: "80px 20px",
          }}
        >
          <div
            style={{
              textAlign: "center",
            }}
          >
            <div
              className="product-loading-spinner"
              style={{
                width: "42px",
                height: "42px",
                border: "3px solid #e5e5e5",
                borderTopColor: "#111",
                borderRadius: "50%",
                margin: "0 auto 18px",
              }}
            />

            <p
              style={{
                margin: 0,
                color: "#666",
                fontSize: "14px",
              }}
            >
              Loading product...
            </p>
          </div>
        </main>

        <Footer />

        <style jsx>{`
          .product-loading-spinner {
            animation: spin 0.8s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ERROR
  |--------------------------------------------------------------------------
  */

  if (error) {
    return (
      <>
        <Navbar />

        <main
          style={{
            minHeight: "70vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "80px 20px",
            background: "#fafafa",
          }}
        >
          <div
            style={{
              textAlign: "center",
              maxWidth: "500px",
            }}
          >
            <div
              style={{
                width: "72px",
                height: "72px",
                margin: "0 auto 24px",
                borderRadius: "50%",
                background: "#111",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon
                icon="solar:danger-triangle-linear"
                width="32"
              />
            </div>

            <h1
              style={{
                fontSize: "32px",
                fontWeight: 700,
                color: "#111",
                margin: "0 0 12px",
              }}
            >
              Unable to Load Product
            </h1>

            <p
              style={{
                color: "#666",
                fontSize: "15px",
                lineHeight: 1.7,
                margin: "0 0 28px",
              }}
            >
              {error}
            </p>

            <Link
              href="/products"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "14px 22px",
                background: "#111",
                color: "#fff",
                textDecoration: "none",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              <Icon
                icon="solar:arrow-left-linear"
                width="18"
              />

              Back to Products
            </Link>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | PRODUCT NOT FOUND
  |--------------------------------------------------------------------------
  */

  if (!product) {
    return (
      <>
        <Navbar />

        <main
          style={{
            minHeight: "70vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "80px 20px",
            background: "#fafafa",
          }}
        >
          <div
            style={{
              textAlign: "center",
              maxWidth: "500px",
            }}
          >
            <div
              style={{
                width: "72px",
                height: "72px",
                margin: "0 auto 24px",
                borderRadius: "50%",
                background: "#111",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon
                icon="solar:bag-cross-linear"
                width="32"
              />
            </div>

            <h1
              style={{
                fontSize: "32px",
                fontWeight: 700,
                color: "#111",
                margin: "0 0 12px",
              }}
            >
              Product Not Found
            </h1>

            <p
              style={{
                color: "#666",
                fontSize: "15px",
                lineHeight: 1.7,
                margin: "0 0 28px",
              }}
            >
              The product you&apos;re looking for may have
              been removed or the product link is
              incorrect.
            </p>

            <Link
              href="/products"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "14px 22px",
                background: "#111",
                color: "#fff",
                textDecoration: "none",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              <Icon
                icon="solar:arrow-left-linear"
                width="18"
              />

              Back to Products
            </Link>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  const summary = firstSentence(product.description);
  const paragraphs = toParagraphs(product.description);
  const categoryName = product.category?.name || "";
  const categoryHref = product.category?.slug
    ? `/categories/${product.category.slug}`
    : "/products";
  const lowStock =
    !isOutOfStock && product.stock <= product.lowStockThreshold;
  const sizeLabel = selectedSize
    ? `${selectedSize} selected`
    : "Select a size";

  const accordions: AccordionItem[] = [
    {
      id: "description",
      title: "Description",
      body: paragraphs.length > 0
        ? paragraphs.map((text, index) => <p key={index}>{text}</p>)
        : null,
    },
    {
      id: "set",
      title: "What's in the set",
      body: product.setIncludes?.length ? (
        <ul>
          {product.setIncludes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null,
    },
    {
      id: "fabric",
      title: "Fabric & care",
      body:
        product.fabric || product.care ? (
          <>
            {product.fabric ? (
              <p>
                <strong>Fabric:</strong> {product.fabric}
              </p>
            ) : null}
            {product.care ? (
              <p>
                <strong>Care:</strong> {product.care}
              </p>
            ) : null}
          </>
        ) : null,
    },
    {
      id: "fit",
      title: "Size & fit",
      body: product.sizeFit ? <p>{product.sizeFit}</p> : null,
    },
    {
      id: "delivery",
      title: "Delivery & exchanges",
      body: <p>{DELIVERY_COPY}</p>,
    },
  ];

  /*
  |--------------------------------------------------------------------------
  | MAIN PAGE
  |--------------------------------------------------------------------------
  */

  return (
    <>
      <Navbar />

      <main className="pdp">
        <div className="pdp-shell">
          <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              {categoryName ? (
                <li>
                  <Link href={categoryHref}>{categoryName}</Link>
                </li>
              ) : null}
              <li aria-current="page">{product.name}</li>
            </ol>
          </nav>

          <div className="pdp-top">
            <Gallery
              name={product.name}
              images={product.images || []}
              discount={discountPercentage}
            />

            {/* ================= PRODUCT INFO ================= */}

            <div className="pdp-info" ref={infoRef}>
              <WishlistButton productId={product._id} placement="right" className="pdp-wishlist" />

              {categoryName ? (
                <Link href={categoryHref} className="pdp-category">
                  {categoryName}
                </Link>
              ) : null}

              <h1 className="pdp-name">{product.name}</h1>

              {summary ? <p className="pdp-summary">{summary}</p> : null}

              <p className="pdp-price">
                <span className="pdp-price-now">{formatPrice(discountedPrice)}</span>
                {discountPercentage > 0 ? (
                  <>
                    <s>
                      <span className="sr-only">Was </span>
                      {formatPrice(oldPrice)}
                    </s>
                    <span className="pdp-save">Save {discountPercentage}%</span>
                  </>
                ) : null}
              </p>

              <p
                className={`pdp-stock${isOutOfStock ? " is-out" : lowStock ? " is-low" : ""}`}
              >
                <span aria-hidden="true" />
                {isOutOfStock
                  ? "Out of stock"
                  : lowStock
                    ? `Only ${product.stock} left`
                    : "In stock"}
              </p>

              {/* COLOUR */}

              {product.colors?.length > 0 ? (
                <div className="pdp-option">
                  <p className="pdp-option-label">
                    Colour <span>{selectedColor || product.colors[0]}</span>
                  </p>

                  {product.colors.length === 1 ? (
                    <span className="pdp-swatch-image" aria-hidden="true">
                      {product.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={getCloudinaryImageUrl(product.images[0], 120)} alt="" />
                      ) : null}
                    </span>
                  ) : (
                    <div className="pdp-choices" role="group" aria-label="Colour">
                      {product.colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className="pdp-choice is-wide"
                          aria-pressed={selectedColor === color}
                          onClick={() => setSelectedColor(color)}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}

              {/* SIZE */}

              {product.sizes?.length > 0 ? (
                <div className="pdp-option pdp-size-option" ref={sizeRowRef}>
                  <div className="pdp-option-row">
                    <p className="pdp-option-label">
                      Size <span>{sizeLabel}</span>
                    </p>
                    <button
                      type="button"
                      className="pdp-link-button"
                      onClick={() => setSizeGuideOpen(true)}
                      aria-haspopup="dialog"
                      aria-expanded={sizeGuideOpen}
                    >
                      Size guide
                    </button>
                  </div>

                  <div className="pdp-choices pdp-sizes" role="group" aria-label="Size">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        className="pdp-choice"
                        aria-pressed={selectedSize === size}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* QUANTITY + ACTIONS */}

              <div className="pdp-buy">
                {!isOutOfStock ? (
                  <div className="pdp-qty" role="group" aria-label="Quantity">
                    <button
                      type="button"
                      onClick={decreaseQuantity}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Icon icon="solar:minus-linear" width={16} height={16} />
                    </button>
                    <span aria-live="polite">{quantity}</span>
                    <button
                      type="button"
                      onClick={increaseQuantity}
                      disabled={quantity >= maxQuantity}
                      aria-label="Increase quantity"
                    >
                      <Icon icon="solar:add-linear" width={16} height={16} />
                    </button>
                  </div>
                ) : null}

                <button
                  type="button"
                  className="pdp-add"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || sizeMissing}
                >
                  {isOutOfStock
                    ? "Out of stock"
                    : sizeMissing
                      ? "Select a size"
                      : added
                        ? "Added to cart"
                        : "Add to cart"}
                </button>

                <button
                  type="button"
                  className="pdp-buy-now"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock || sizeMissing}
                >
                  {sizeMissing && !isOutOfStock ? "Select a size" : "Buy now"}
                </button>
              </div>

              {PINCODE_CHECK_ENABLED ? <PincodeCheck /> : null}

              <ul className="pdp-trust">
                <li>
                  <Icon icon="solar:delivery-linear" width={20} height={20} aria-hidden="true" />
                  Fast &amp; secure delivery
                </li>
                <li>
                  <Icon icon="solar:shield-check-linear" width={20} height={20} aria-hidden="true" />
                  Quality assured
                </li>
                <li>
                  <Icon icon="solar:refresh-linear" width={20} height={20} aria-hidden="true" />
                  Easy exchanges
                </li>
              </ul>

              <Accordion items={accordions} defaultOpen="description" />
            </div>
          </div>
        </div>

        <DetailsBand
          name={product.name}
          images={product.images || []}
          highlights={product.highlights}
          detailImageIndex={product.detailImageIndex}
        />

        <HowToWear
          name={product.name}
          images={product.images || []}
          stylingNote={product.stylingNote}
          occasions={product.occasions}
          stylingImageIndex={product.stylingImageIndex}
        />

        <Reviews name={product.name} />

        <RelatedProducts
          products={related}
          viewAllHref={categoryHref}
        />

        <StickyBar
          price={discountedPrice}
          sizeLabel={product.sizes?.length > 0 ? sizeLabel : ""}
          disabled={isOutOfStock}
          sizeMissing={sizeMissing}
          added={added}
          outOfStock={isOutOfStock}
          onAdd={sizeMissing ? goToSizePicker : handleAddToCart}
        />
      </main>

      {sizeGuideOpen && (
        <div
          className="size-guide-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSizeGuideOpen(false);
            }
          }}
        >
          <section
            className="size-guide-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            aria-describedby="size-guide-description"
          >
            <header className="size-guide-header">
              <div>
                <p className="size-guide-eyebrow">HOUSE OF ORIVE · FIT GUIDE</p>
                <h2 id="size-guide-title">Find your perfect fit</h2>
                <p id="size-guide-description">Use the measuring guide below, then compare your measurements with the garment size chart.</p>
              </div>

              <button
                type="button"
                className="size-guide-close"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
              >
                <Icon icon="solar:close-linear" width={22} height={22} />
              </button>
            </header>

            <div className="size-guide-body">
              <div className="size-guide-measure-layout">
                <div className="size-guide-instructions">
                  <div className="size-guide-section-heading">
                    <span>01 / MEASUREMENT</span>
                    <h3>How to measure</h3>
                    <p>Keep the measuring tape level and comfortably snug, not tight.</p>
                  </div>

                  <div className="size-guide-instruction-list">
                    <article>
                      <span className="size-guide-step">01</span>
                      <div>
                        <h4>Chest / Bust</h4>
                        <p>Measure around the fullest part of your bust, keeping the tape parallel to the floor.</p>
                      </div>
                    </article>
                    <article>
                      <span className="size-guide-step">02</span>
                      <div>
                        <h4>Waist</h4>
                        <p>Measure around the narrowest point of your waist, with the tape level.</p>
                      </div>
                    </article>
                    <article>
                      <span className="size-guide-step">03</span>
                      <div>
                        <h4>Low waist</h4>
                        <p>Measure around the lower waistline, below your natural waist.</p>
                      </div>
                    </article>
                    <article>
                      <span className="size-guide-step">04</span>
                      <div>
                        <h4>Hip</h4>
                        <p>Measure around the fullest part of your hips while standing naturally.</p>
                      </div>
                    </article>
                    <article>
                      <span className="size-guide-step">05</span>
                      <div>
                        <h4>Inseam</h4>
                        <p>Measure along the inside of your leg, from the crotch to the ankle.</p>
                      </div>
                    </article>
                  </div>
                </div>

                <div className="size-guide-figure-panel">
                  <span className="size-guide-figure-label">HOUSE OF ORIVE SIZE GUIDE</span>
                  <img
                    className="size-guide-figure"
                    src={sizeGuideImage.src}
                    alt="House Of Orive body measurement reference showing chest, waist, low waist, hip and inseam positions"
                    loading="eager"
                    decoding="async"
                  />
                  <p>Use this guide to locate each measurement point. Measure over light clothing with the tape kept level.</p>
                </div>
              </div>

              <div className="size-guide-chart-section">
                <div className="size-guide-section-heading size-guide-chart-heading">
                  <span>02 / SIZE CHART</span>
                  <h3>Garment measurements</h3>
                  <p>All garment measurements below are in inches.</p>
                </div>

                <div className="size-guide-table-scroll">
                  <table className="size-guide-table">
                    <thead>
                      <tr>
                        <th>Size</th>
                        <th>Chest</th>
                        <th>Waist</th>
                        <th>Hip</th>
                        <th>Kurta length</th>
                        <th>Shalwar length</th>
                        <th>Shalwar (elastic)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { size: "XS", chest: 38, waist: 36, hip: 42, kurta: 32, shalwar: 39, elastic: 26 },
                        { size: "S", chest: 40, waist: 38, hip: 44, kurta: 32, shalwar: 39, elastic: 28 },
                        { size: "M", chest: 42, waist: 40, hip: 46, kurta: 32, shalwar: 39, elastic: 30 },
                        { size: "L", chest: 44, waist: 42, hip: 48, kurta: 32, shalwar: 39, elastic: 32 },
                        { size: "XL", chest: 46, waist: 44, hip: 50, kurta: 32, shalwar: 39, elastic: 34 },
                      ].map((row) => (
                        <tr key={row.size}>
                          <th scope="row">{row.size}</th>
                          <td>{row.chest}</td>
                          <td>{row.waist}</td>
                          <td>{row.hip}</td>
                          <td>{row.kurta}</td>
                          <td>{row.shalwar}</td>
                          <td>{row.elastic}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="size-guide-note">
                  <Icon icon="solar:info-circle-linear" width={18} height={18} />
                  <p>For XXL or help choosing between sizes, please contact our team before placing your order.</p>
                </div>
              </div>
            </div>

            <footer className="size-guide-footer">
              <span>HOUSE OF ORIVE</span>
              <span>Thoughtfully made. Made to fit.</span>
            </footer>
          </section>
        </div>
      )}

      <Footer />

      {/* RESPONSIVE */}

      <style jsx>{`
        .size-guide-backdrop {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: rgba(18, 17, 15, 0.68);
          -webkit-backdrop-filter: none;
          backdrop-filter: none;
        }

        .size-guide-dialog {
          display: flex;
          flex-direction: column;
          width: min(1120px, 100%);
          max-height: min(92vh, 940px);
          overflow: hidden;
          border: 0;
          border-radius: 0;
          background: #fbfaf7;
          color: #171613;
          box-shadow: 0 28px 90px rgba(0, 0, 0, 0.28);
        }

        .size-guide-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 24px;
          padding: 28px 32px 24px;
          border-bottom: 1px solid #e7e2d9;
        }

        .size-guide-eyebrow,
        .size-guide-section-heading > span,
        .size-guide-figure-label {
          margin: 0;
          color: #8b7a64;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
        }

        .size-guide-header h2 {
          margin: 9px 0 7px;
          color: #171613;
          font-family: var(--font-display);
          font-size: clamp(27px, 3.3vw, 40px);
          font-weight: 500;
          letter-spacing: -0.045em;
          line-height: 1.05;
        }

        .size-guide-header > div > p:last-child {
          margin: 0;
          color: #77716a;
          font-size: 12px;
          line-height: 1.65;
        }

        .size-guide-close {
          display: flex;
          flex: 0 0 38px;
          width: 38px;
          height: 38px;
          align-items: center;
          justify-content: center;
          border: 1px solid #e4ded5;
          border-radius: 0;
          background: #fff;
          color: #222;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .size-guide-close:hover {
          background: #171613;
          color: #fff;
        }

        .size-guide-body {
          overflow-y: auto;
          padding: 26px 32px 30px;
          overscroll-behavior: contain;
        }

        .size-guide-measure-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.05fr) minmax(330px, 0.95fr);
          gap: 30px;
          align-items: stretch;
          padding-bottom: 30px;
          border-bottom: 1px solid #e7e2d9;
        }

        .size-guide-section-heading h3 {
          margin: 8px 0 7px;
          color: #171613;
          font-family: var(--font-display);
          font-size: 25px;
          font-weight: 500;
          letter-spacing: -0.035em;
        }

        .size-guide-section-heading > p {
          margin: 0;
          color: #77716a;
          font-size: 12px;
          line-height: 1.7;
        }

        .size-guide-instruction-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px 22px;
          margin-top: 25px;
        }

        .size-guide-instruction-list article {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          min-width: 0;
        }

        .size-guide-step {
          display: inline-flex;
          flex: 0 0 27px;
          width: 27px;
          height: 27px;
          align-items: center;
          justify-content: center;
          border: 1px solid #ded6ca;
          border-radius: 0;
          color: #887965;
          font-family: var(--font-display);
          font-size: 11px;
        }

        .size-guide-instruction-list h4 {
          margin: 1px 0 5px;
          color: #24211d;
          font-size: 12px;
          font-weight: 700;
        }

        .size-guide-instruction-list p {
          margin: 0;
          color: #77716a;
          font-size: 12px;
          line-height: 1.7;
        }

        .size-guide-figure-panel {
          display: flex;
          min-width: 0;
          min-height: 0;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: 0;
          border: 0;
          border-radius: 0;
          background: transparent;
          text-align: center;
        }

        .size-guide-figure {
          display: block;
          width: 100%;
          max-width: 520px;
          height: 500px;
          margin: 12px auto 14px;
          border: 0;
          border-radius: 0;
          object-fit: contain;
          object-position: center;
          background: transparent;
        }

        .size-guide-figure-panel > p {
          max-width: 340px;
          margin: 0;
          color: #82796e;
          font-size: 12px;
          line-height: 1.65;
        }

        .size-guide-image-fallback {
          display: flex;
          width: 100%;
          min-height: 410px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #77716a;
          text-align: center;
        }

        .size-guide-image-fallback p {
          margin: 0;
          color: #24211d;
          font-size: 14px;
          font-weight: 600;
        }

        .size-guide-image-fallback span {
          max-width: 260px;
          font-size: 11px;
          line-height: 1.6;
        }

        .size-guide-chart-section {
          padding-top: 27px;
        }

        .size-guide-chart-heading {
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 0 15px;
          margin-bottom: 17px;
        }

        .size-guide-chart-heading > span {
          width: 100%;
        }

        .size-guide-chart-heading h3 {
          margin-bottom: 0;
        }

        .size-guide-chart-heading > p {
          font-size: 12px;
        }

        .size-guide-table-scroll {
          width: 100%;
          overflow-x: auto;
          border: 1px solid #ded9d0;
          border-radius: 0;
          background: #fff;
          -webkit-overflow-scrolling: touch;
        }

        .size-guide-table {
          width: 100%;
          min-width: 790px;
          border-collapse: collapse;
          text-align: center;
        }

        .size-guide-table th,
        .size-guide-table td {
          padding: 13px 12px;
          border-right: 1px solid #e7e2d9;
          border-bottom: 1px solid #e7e2d9;
          font-size: 11px;
          white-space: nowrap;
        }

        .size-guide-table thead th {
          background: #171613;
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .size-guide-table tbody th {
          background: #f7f5f1;
          color: #25221d;
          font-weight: 700;
        }

        .size-guide-table tbody td {
          color: #55504a;
        }

        .size-guide-table tr:last-child th,
        .size-guide-table tr:last-child td {
          border-bottom: 0;
        }

        .size-guide-table th:last-child,
        .size-guide-table td:last-child {
          border-right: 0;
        }

        .size-guide-note {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin-top: 15px;
          padding: 12px 14px;
          border: 1px solid #e5ddd0;
          border-radius: 0;
          background: #f4f0e8;
          color: #6f6251;
        }

        .size-guide-note :global(svg) {
          flex: 0 0 auto;
          margin-top: 1px;
        }

        .size-guide-note p {
          margin: 0;
          font-size: 12px;
          line-height: 1.6;
        }

        .size-guide-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 13px 32px;
          border-top: 1px solid #e7e2d9;
          background: #f6f3ed;
          color: #8b7a64;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .size-guide-footer span:last-child {
          color: #8b857c;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-align: right;
        }

        @media (max-width: 760px) {
          .size-guide-backdrop {
            align-items: flex-end;
            padding: 10px;
          }

          .size-guide-dialog {
            width: 100%;
            max-height: 94vh;
            border-radius: 0;
          }

          .size-guide-header {
            padding: 21px 19px 18px;
          }

          .size-guide-header h2 {
            font-size: 29px;
          }

          .size-guide-body {
            padding: 20px 19px 23px;
          }

          .size-guide-measure-layout {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .size-guide-instruction-list {
            grid-template-columns: 1fr;
            gap: 14px;
          }

          .size-guide-figure-panel {
            min-height: 0;
            padding: 0;
          }

          .size-guide-figure {
            width: 100%;
            max-width: 440px;
            height: 400px;
            margin: 10px auto 12px;
          }

          .size-guide-image-fallback {
            min-height: 320px;
          }

          .size-guide-footer {
            padding: 12px 19px;
            font-size: 11px;
          }
        }

        @media (max-width: 420px) {
          .size-guide-backdrop {
            padding: 0;
          }

          .size-guide-dialog {
            max-height: 96vh;
            border-radius: 0;
          }

          .size-guide-header {
            gap: 10px;
            padding: 18px 15px 15px;
          }

          .size-guide-close {
            flex-basis: 34px;
            width: 34px;
            height: 34px;
          }

          .size-guide-body {
            padding: 18px 15px 20px;
          }

          .size-guide-figure-panel {
            min-height: 0;
          }

          .size-guide-figure {
            height: 340px;
          }

          .size-guide-image-fallback {
            min-height: 285px;
          }

          .size-guide-footer {
            padding: 11px 15px;
          }
        }


      `}</style>
    </>
  );
}