import Image from "next/image";

/*
  Founder portrait. Swap this path (and its size) to replace the photo.
  The current file is cropped from the original "Meet the Founder" banner
  (582x678). A higher-resolution original photo (at least 900px wide,
  portrait ratio) would look sharper on large screens.
*/
export const FOUNDER_PORTRAIT = {
  src: "/images/founder-tarannum-ara.webp",
  width: 582,
  height: 678,
};

export default function BrandStory() {
  return (
    <section
      aria-labelledby="founder-heading"
      className="w-full bg-[#ECEAE6] px-4 py-16 text-[#1b1b1b] sm:px-8 md:py-20 lg:px-12 lg:py-28"
    >
      {/*
        Mobile/tablet: heading, portrait, text (stacked).
        Desktop: portrait left; heading and text right.
      */}
      <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-20 lg:gap-y-8">
        <h2
          id="founder-heading"
          className="text-center text-[44px] font-semibold uppercase leading-[0.95] sm:text-[56px] lg:col-start-2 lg:row-start-1 lg:self-end lg:text-left lg:text-[72px] xl:text-[84px]"
        >
          Meet the Founder
        </h2>

        <figure className="m-0 mx-auto w-full max-w-[400px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-w-[420px] lg:self-center">
          <Image
            src={FOUNDER_PORTRAIT.src}
            width={FOUNDER_PORTRAIT.width}
            height={FOUNDER_PORTRAIT.height}
            alt="Tarannum Ara, founder of House of Orive"
            sizes="(min-width: 1024px) 420px, (min-width: 640px) 400px, calc(100vw - 32px)"
            className="block h-auto w-full grayscale"
          />
        </figure>

        <div className="mx-auto w-full max-w-[600px] lg:col-start-2 lg:row-start-2 lg:mx-0 lg:self-start">
          <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#555]">
            Tarannum Ara | Founder &amp; Creative Director of HOUSE OF ORIVE
          </p>

          <div className="mt-6 space-y-4 text-[15px] leading-[1.75] text-[#2b2b2b] md:text-[16px]">
            <p className="m-0">
              I&apos;m Tarannum Ara, the founder of HOUSE OF ORIVE and a
              Fashion Design graduate from the World University of Design,
              Sonipat. My love for fabrics, creativity, and thoughtful design
              inspired me to build ORIVE, a brand that brings together the
              beauty of Indian heritage and the elegance of modern fashion.
            </p>

            <p className="m-0">
              Every ORIVE collection reflects my personal vision of creating
              timeless, comfortable, and thoughtfully designed pieces that
              make every woman feel confident and uniquely herself. With every
              collection, I hope to bring a little more meaning, beauty, and
              individuality into your wardrobe.
            </p>
          </div>

          <p className="mb-0 mt-8 text-[15px] text-[#2b2b2b] md:text-[16px]">
            With love,
            <span className="font-display mt-1 block text-[30px] font-semibold italic leading-tight text-[#111] md:text-[34px]">
              Tarannum Ara
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
