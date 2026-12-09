/*
  Optional product page content fields, shared by the product model,
  the admin APIs, the admin forms and the product page.
*/

export type ProductHighlight = { title: string; text: string };

export type ProductPageContent = {
  setIncludes?: string[];
  fabric?: string;
  care?: string;
  sizeFit?: string;
  highlights?: ProductHighlight[];
  stylingNote?: string;
  occasions?: string[];
  detailImageIndex?: number;
  stylingImageIndex?: number;
};

export const PRODUCT_CONTENT_KEYS = [
  "setIncludes",
  "fabric",
  "care",
  "sizeFit",
  "highlights",
  "stylingNote",
  "occasions",
  "detailImageIndex",
  "stylingImageIndex",
] as const;

export const MAX_HIGHLIGHTS = 3;

const TEXT_LIMIT = 2000;

function cleanText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim().slice(0, TEXT_LIMIT);
  return text || undefined;
}

function cleanList(value: unknown): string[] | undefined {
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/\r?\n|,/)
      : [];

  const list = items
    .map((item) => (typeof item === "string" ? item.trim().slice(0, 200) : ""))
    .filter(Boolean)
    .slice(0, 20);

  return list.length > 0 ? list : undefined;
}

function cleanHighlights(value: unknown): ProductHighlight[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const list = value
    .map((item) => {
      const entry = (item || {}) as Record<string, unknown>;
      return {
        title: cleanText(entry.title)?.slice(0, 120) || "",
        text: cleanText(entry.text)?.slice(0, 300) || "",
      };
    })
    .filter((item) => item.title)
    .slice(0, MAX_HIGHLIGHTS);

  return list.length > 0 ? list : undefined;
}

function cleanIndex(value: unknown, imageCount: number): number | undefined {
  if (value === "" || value === null || value === undefined) return undefined;
  const index = Math.floor(Number(value));
  if (!Number.isFinite(index) || index < 0) return undefined;
  if (imageCount > 0 && index >= imageCount) return undefined;
  return index;
}

/**
 * Sanitises the content fields found in a request body.
 * Only keys present in the body are returned, so a PATCH can leave the
 * others untouched. `unset` lists keys that were sent empty.
 */
export function sanitizeProductContent(
  body: Record<string, unknown>,
  imageCount: number
): { set: ProductPageContent; unset: string[] } {
  const set: Record<string, unknown> = {};
  const unset: string[] = [];

  for (const key of PRODUCT_CONTENT_KEYS) {
    if (!(key in body)) continue;

    const raw = body[key];
    let value: unknown;

    switch (key) {
      case "setIncludes":
      case "occasions":
        value = cleanList(raw);
        break;
      case "highlights":
        value = cleanHighlights(raw);
        break;
      case "detailImageIndex":
      case "stylingImageIndex":
        value = cleanIndex(raw, imageCount);
        break;
      default:
        value = cleanText(raw);
    }

    if (value === undefined) {
      unset.push(key);
    } else {
      set[key] = value;
    }
  }

  return { set: set as ProductPageContent, unset };
}

/** Reads the content fields from a stored product for the storefront. */
export function readProductContent(product: Record<string, unknown>): ProductPageContent {
  const { set } = sanitizeProductContent(
    Object.fromEntries(
      PRODUCT_CONTENT_KEYS.filter((key) => product[key] !== undefined).map((key) => [
        key,
        product[key],
      ])
    ),
    Array.isArray(product.images) ? product.images.length : 0
  );

  return set;
}
