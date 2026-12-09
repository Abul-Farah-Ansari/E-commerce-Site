/*
  Shop by Colour groups.

  Each group maps to product slugs until real collections exist in the
  database. Edit this file to add, remove or reorder groups. The first
  group is shown as the tall feature tile.
*/

export type ColourStory = {
  /* Used in the /products link and as the collection title there. */
  name: string;
  /* Two swatch colours shown as dots on the tile. */
  swatches: [string, string];
  /* Product slugs in this group, in display order. */
  slugs: string[];
  /* Optional: which product and image to use for the tile photo.
     Defaults to the first available product and its first image. */
  imageSlug?: string;
  imageIndex?: number;
};

export const COLOUR_STORIES: ColourStory[] = [
  {
    name: "Indigo & Ivory",
    swatches: ["#2F4A9A", "#F4EFE4"],
    slugs: [
      "chandrika-ivory-with-indigo-print",
      "neelam",
      "gulnaar",
      "ivory-mosaic",
    ],
  },
  {
    name: "Crimson & Navy",
    swatches: ["#C42B4A", "#1F2A4D"],
    slugs: ["rangrez", "surkh-rich-crimson-red-hue"],
  },
  {
    name: "Forest & Olive",
    swatches: ["#1F5A3A", "#6B7A3A"],
    slugs: ["sukoon", "mitti"],
  },
  {
    name: "Gold & Caramel",
    swatches: ["#C9A13B", "#A86A3D"],
    slugs: ["sunehra-dhaaga"],
  },
  {
    name: "Noir",
    swatches: ["#141210", "#B89B78"],
    slugs: ["noir-sauvage"],
  },
];

export function colourStoryHref(story: ColourStory): string {
  const params = new URLSearchParams({
    slugs: story.slugs.join(","),
    collection: story.name,
  });

  return `/products?${params.toString()}`;
}
