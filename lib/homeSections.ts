/*
  Content for the homepage sections added after the hero.
  Images always come from the product records in the database; these
  entries only say which product (and which of its images) to use.
*/

export type ProductFlag = "newArrival" | "featured" | "sale";

export type CategoryCard = {
  title: string;
  line: string;
  href: string;
  /* Product whose image is shown on the card. */
  productSlug?: string;
  imageIndex?: number;
  /* Used when productSlug is missing or not active. */
  fallbackFlag?: ProductFlag;
};

export const SHOP_BY_CATEGORY = {
  intro: "From the newest drops to the pieces customers keep coming back for.",
  cards: [
    {
      title: "Women",
      line: "Every piece in the collection",
      href: "/categories/women",
      productSlug: "ivory-mosaic",
      imageIndex: 0,
    },
    {
      title: "New Arrivals",
      line: "Fresh from the studio",
      href: "/products?sort=newest&filter=new-arrivals",
      productSlug: "surkh-rich-crimson-red-hue",
      imageIndex: 0,
      fallbackFlag: "newArrival",
    },
    {
      title: "Best Sellers",
      line: "The pieces customers love most",
      href: "/products?sort=featured&filter=best-sellers",
      productSlug: "sukoon",
      imageIndex: 1,
      fallbackFlag: "featured",
    },
    {
      title: "Sale",
      line: "Considered styles at special prices",
      href: "/sale",
      productSlug: "gulnaar",
      imageIndex: 0,
      fallbackFlag: "sale",
    },
  ] satisfies CategoryCard[],
};

export const SHOP_BY_COLOUR_INTRO =
  "Every Orive piece begins with a palette. Start with the colours you love and find the pieces that carry them.";

export type CloserDetail = {
  slug: string;
  title: string;
  caption: string;
  /* Which of the product's images shows this detail best. */
  imageIndex: number;
};

export const LOOK_CLOSER = {
  intro: "The details are where an Orive piece earns its place. Choose one to see it up close.",
  details: [
    {
      slug: "chandrika-ivory-with-indigo-print",
      title: "Indigo placement print",
      caption:
        "A dense indigo yoke flows into printed sleeve panels, with scattered motifs across an ivory base.",
      imageIndex: 2,
    },
    {
      slug: "sukoon",
      title: "Pearl-like line work",
      caption:
        "Delicate pearl-like lines trace soft loops across a forest-green kurta and its cuffs.",
      imageIndex: 4,
    },
    {
      slug: "neelam",
      title: "Lace-edged seams",
      caption:
        "Fine dark lace follows the seams and cuffs, framing geometric indigo motifs on ivory.",
      imageIndex: 1,
    },
    {
      slug: "mitti",
      title: "Ivory lace cuffs",
      caption:
        "Soft ivory lace finishes the sleeves of an olive kurta, worn with botanical-print bottoms.",
      imageIndex: 0,
    },
  ] satisfies CloserDetail[],
};

export type LookHotspot = {
  label: string;
  line: string;
  /* Position on the photo, in percent from the left and top. */
  x: number;
  y: number;
};

export const SHOP_THE_LOOK = {
  intro: "Tap a point on the photo to see what makes this outfit.",
  slug: "noir-sauvage",
  imageIndex: 0,
  tagline: "Where wild expression meets understated elegance.",
  hotspots: [
    {
      label: "Leopard-inspired print",
      line: "A statement surface print across the kurta and sleeves.",
      x: 33,
      y: 47,
    },
    {
      label: "Lace trim",
      line: "Black lace and trim detailing at the cuffs, seams and hem.",
      x: 24,
      y: 64,
    },
    {
      label: "Dupatta",
      line: "Lightweight black dupatta, worn over one shoulder.",
      x: 57,
      y: 30,
    },
    {
      label: "Black bottoms",
      line: "Coordinated relaxed black bottoms with a lace-edged hem.",
      x: 71,
      y: 70,
    },
  ] satisfies LookHotspot[],
};
