/**
 * Requests appropriately sized, automatically formatted Cloudinary images.
 * Non-Cloudinary URLs are returned unchanged.
 */
export function getCloudinaryImageUrl(url: string, width: number): string {
  if (!url || !url.includes("res.cloudinary.com")) {
    return url;
  }

  return url.replace(
    "/image/upload/",
    `/image/upload/f_auto,q_auto,w_${width}/`
  );
}

/** Builds a srcSet string for the given widths. */
export function getCloudinarySrcSet(url: string, widths: number[]): string | undefined {
  if (!url || !url.includes("res.cloudinary.com")) {
    return undefined;
  }

  return widths
    .map((width) => `${getCloudinaryImageUrl(url, width)} ${width}w`)
    .join(", ");
}
