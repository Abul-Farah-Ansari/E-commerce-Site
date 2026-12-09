"use client";

/* eslint-disable @next/next/no-img-element -- admin thumbnails of uploaded URLs */

import { MAX_HIGHLIGHTS, type ProductPageContent } from "@/lib/productContent";

/* Form state for the optional product page content. All strings so inputs stay controlled. */
export type ProductContentForm = {
  setIncludes: string;
  fabric: string;
  care: string;
  sizeFit: string;
  highlights: { title: string; text: string }[];
  stylingNote: string;
  occasions: string;
  detailImageIndex: string;
  stylingImageIndex: string;
};

export function emptyContentForm(): ProductContentForm {
  return {
    setIncludes: "",
    fabric: "",
    care: "",
    sizeFit: "",
    highlights: Array.from({ length: MAX_HIGHLIGHTS }, () => ({ title: "", text: "" })),
    stylingNote: "",
    occasions: "",
    detailImageIndex: "",
    stylingImageIndex: "",
  };
}

/** Builds form state from a product returned by the admin API. */
export function contentFormFromProduct(product: Partial<ProductPageContent> | null | undefined): ProductContentForm {
  const form = emptyContentForm();
  if (!product) return form;

  form.setIncludes = (product.setIncludes || []).join("\n");
  form.fabric = product.fabric || "";
  form.care = product.care || "";
  form.sizeFit = product.sizeFit || "";
  form.stylingNote = product.stylingNote || "";
  form.occasions = (product.occasions || []).join(", ");
  form.detailImageIndex =
    typeof product.detailImageIndex === "number" ? String(product.detailImageIndex) : "";
  form.stylingImageIndex =
    typeof product.stylingImageIndex === "number" ? String(product.stylingImageIndex) : "";

  (product.highlights || []).slice(0, MAX_HIGHLIGHTS).forEach((highlight, index) => {
    form.highlights[index] = { title: highlight.title || "", text: highlight.text || "" };
  });

  return form;
}

/** Request body fields. Every key is sent so clearing a field removes it. */
export function contentFormToPayload(form: ProductContentForm) {
  return {
    setIncludes: form.setIncludes.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
    fabric: form.fabric.trim(),
    care: form.care.trim(),
    sizeFit: form.sizeFit.trim(),
    highlights: form.highlights
      .map((item) => ({ title: item.title.trim(), text: item.text.trim() }))
      .filter((item) => item.title),
    stylingNote: form.stylingNote.trim(),
    occasions: form.occasions.split(",").map((item) => item.trim()).filter(Boolean),
    detailImageIndex: form.detailImageIndex === "" ? "" : Number(form.detailImageIndex),
    stylingImageIndex: form.stylingImageIndex === "" ? "" : Number(form.stylingImageIndex),
  };
}

type Props = {
  value: ProductContentForm;
  onChange: (next: ProductContentForm) => void;
  images: string[];
};

const inputClass =
  "w-full rounded-md border border-[#dedede] bg-white px-3 py-2.5 text-[13px] text-[#151515] outline-none focus:border-[#151515]";
const labelClass = "mb-1.5 block text-[12px] font-semibold text-[#151515]";
const hintClass = "mt-1 text-[11px] leading-snug text-[#777]";

export default function ProductPageContentFields({ value, onChange, images }: Props) {
  const update = <K extends keyof ProductContentForm>(key: K, next: ProductContentForm[K]) =>
    onChange({ ...value, [key]: next });

  const updateHighlight = (index: number, field: "title" | "text", next: string) => {
    const highlights = value.highlights.map((item, i) =>
      i === index ? { ...item, [field]: next } : item
    );
    update("highlights", highlights);
  };

  const imagePicker = (key: "detailImageIndex" | "stylingImageIndex", label: string, hint: string) => (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        <button
          type="button"
          role="radio"
          aria-checked={value[key] === ""}
          onClick={() => update(key, "")}
          className={`h-[72px] w-[58px] rounded-md border text-[11px] ${
            value[key] === "" ? "border-[#151515] bg-[#151515] text-white" : "border-[#dedede] bg-white text-[#555]"
          }`}
        >
          None
        </button>
        {images.map((src, index) => (
          <button
            key={`${src}-${index}`}
            type="button"
            role="radio"
            aria-checked={value[key] === String(index)}
            aria-label={`Image ${index + 1}`}
            onClick={() => update(key, String(index))}
            className={`h-[72px] w-[58px] overflow-hidden rounded-md border-2 ${
              value[key] === String(index) ? "border-[#151515]" : "border-transparent"
            }`}
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <p className={hintClass}>{hint}</p>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-xl border border-[#e8e8e8] bg-[#FAF8F5]">
      <div className="border-b border-[#eeeeee] px-[22px] py-5">
        <h2 className="m-0 text-[22px] font-medium text-[#151515]" style={{ fontFamily: "var(--font-display)" }}>
          Product page content
        </h2>
        <p className="mt-1 text-[11px] leading-normal text-[#888]">
          Optional. Each section on the product page only appears when it has content.
        </p>
      </div>

      <div className="grid gap-5 px-[22px] py-5">
        <div>
          <label htmlFor="content-set" className={labelClass}>What&apos;s in the set</label>
          <textarea
            id="content-set"
            rows={3}
            className={inputClass}
            value={value.setIncludes}
            onChange={(event) => update("setIncludes", event.target.value)}
            placeholder={"Kurta\nPants\nDupatta"}
          />
          <p className={hintClass}>One item per line.</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="content-fabric" className={labelClass}>Fabric</label>
            <textarea
              id="content-fabric"
              rows={3}
              className={inputClass}
              value={value.fabric}
              onChange={(event) => update("fabric", event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="content-care" className={labelClass}>Care</label>
            <textarea
              id="content-care"
              rows={3}
              className={inputClass}
              value={value.care}
              onChange={(event) => update("care", event.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="content-size-fit" className={labelClass}>Size &amp; fit</label>
          <textarea
            id="content-size-fit"
            rows={3}
            className={inputClass}
            value={value.sizeFit}
            onChange={(event) => update("sizeFit", event.target.value)}
          />
        </div>

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className={labelClass}>Highlights (In the details)</legend>
          <div className="grid gap-3">
            {value.highlights.map((item, index) => (
              <div key={index} className="grid gap-2 md:grid-cols-[1fr_2fr]">
                <input
                  className={inputClass}
                  value={item.title}
                  onChange={(event) => updateHighlight(index, "title", event.target.value)}
                  placeholder={`Highlight ${index + 1} title`}
                  aria-label={`Highlight ${index + 1} title`}
                />
                <input
                  className={inputClass}
                  value={item.text}
                  onChange={(event) => updateHighlight(index, "text", event.target.value)}
                  placeholder="One short line"
                  aria-label={`Highlight ${index + 1} line`}
                />
              </div>
            ))}
          </div>
          <p className={hintClass}>Up to {MAX_HIGHLIGHTS}. Rows without a title are skipped.</p>
        </fieldset>

        {imagePicker(
          "detailImageIndex",
          "Detail image",
          "Shown in the In the details band. Pick a close-up."
        )}

        <div>
          <label htmlFor="content-styling" className={labelClass}>Styling note (How to wear it)</label>
          <textarea
            id="content-styling"
            rows={3}
            className={inputClass}
            value={value.stylingNote}
            onChange={(event) => update("stylingNote", event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="content-occasions" className={labelClass}>Made for</label>
          <input
            id="content-occasions"
            className={inputClass}
            value={value.occasions}
            onChange={(event) => update("occasions", event.target.value)}
            placeholder="Casual outings, Relaxed gatherings, Everyday dressing"
          />
          <p className={hintClass}>Separate occasions with commas.</p>
        </div>

        {imagePicker(
          "stylingImageIndex",
          "Styling image",
          "Shown next to the styling note."
        )}
      </div>
    </section>
  );
}
