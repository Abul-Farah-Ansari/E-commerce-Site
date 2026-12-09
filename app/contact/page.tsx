"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const ADDRESS =
  "161/62 Ghafoor Nagar, Batla House Chowk, Okhla, New Delhi, Delhi 110025";

const MAP_QUERY = encodeURIComponent(ADDRESS);
const mapUrl = `https://www.google.com/maps?q=${MAP_QUERY}&output=embed`;
const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${MAP_QUERY}`;

const inputClassName =
  "min-h-[50px] w-full rounded-none border border-black/10 bg-white px-4 py-3 text-[16px] text-black outline-none transition duration-200 placeholder:text-black/35 hover:border-black/25 focus:border-black focus:ring-2 focus:ring-black/5 sm:text-sm";

const labelClassName =
  "mb-2.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-black/60 sm:text-[11px]";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <Navbar />

      <main className="overflow-hidden bg-white text-black">
        {/* CONTACT INTRO + DETAILS + FORM */}
        <section className="mx-auto max-w-[1440px] px-4 pb-12 pt-9 sm:px-8 sm:py-14 lg:px-16 lg:py-20">
          <div className="mb-9 max-w-2xl sm:mb-12 lg:mb-16">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-black/45 sm:w-9" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/45 sm:text-[11px] sm:tracking-[0.24em]">
                We&apos;re Here To Help
              </p>
            </div>
            <h1 className="mt-4 max-w-xl font-serif text-[2.35rem] leading-[1.08] tracking-[-0.045em] sm:mt-5 sm:text-5xl lg:text-6xl">
              Let&apos;s start a conversation.
            </h1>
            <p className="mt-4 max-w-lg text-[13px] leading-6 text-black/55 sm:mt-5 sm:text-sm sm:leading-7">
              Have a question about an order, a piece from our collection, or
              anything else? Send us a message. We&apos;re happy to help.
            </p>
          </div>

          <div className="grid items-start gap-10 sm:gap-14 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
            {/* CONTACT INFORMATION */}
            <div className="min-w-0">
              <div className="mb-4 flex items-center justify-between border-b border-black/10 pb-3 sm:mb-5">
                <h2 className="font-serif text-2xl tracking-[-0.025em] sm:text-3xl">
                  Get in touch
                </h2>
                <span className="text-[9px] font-medium uppercase tracking-[0.18em] text-black/35 sm:text-[10px]">
                  Contact details
                </span>
              </div>

              <div className="divide-y divide-black/10 border-y border-black/10">
                <a
                  href="mailto:contact@houseoforive.in"
                  className="group flex min-w-0 items-center gap-4 py-5 transition-colors hover:bg-[#faf9f6] sm:gap-5 sm:px-3 sm:py-6"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-black/10 bg-[#faf9f6] transition-colors group-hover:bg-white sm:h-12 sm:w-12">
                    <Icon icon="solar:letter-linear" width={21} height={21} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.17em] text-black/45 sm:text-[11px]">
                      Email us
                    </span>
                    <span className="mt-1.5 block break-all text-[13px] font-medium sm:text-sm">
                      contact@houseoforive.in
                    </span>
                  </span>
                  <Icon
                    icon="solar:arrow-up-right-linear"
                    width={18}
                    height={18}
                    className="shrink-0 text-black/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>

                <a
                  href="tel:+918448658341"
                  className="group flex items-center gap-4 py-5 transition-colors hover:bg-[#faf9f6] sm:gap-5 sm:px-3 sm:py-6"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-black/10 bg-[#faf9f6] transition-colors group-hover:bg-white sm:h-12 sm:w-12">
                    <Icon icon="solar:phone-linear" width={21} height={21} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.17em] text-black/45 sm:text-[11px]">
                      Call us
                    </span>
                    <span className="mt-1.5 block text-[13px] font-medium sm:text-sm">
                      +91 84486 58341
                    </span>
                  </span>
                  <Icon
                    icon="solar:arrow-up-right-linear"
                    width={18}
                    height={18}
                    className="shrink-0 text-black/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-4 py-5 transition-colors hover:bg-[#faf9f6] sm:gap-5 sm:px-3 sm:py-6"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-black/10 bg-[#faf9f6] transition-colors group-hover:bg-white sm:h-12 sm:w-12">
                    <Icon icon="solar:map-point-linear" width={21} height={21} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.17em] text-black/45 sm:text-[11px]">
                      Visit us
                    </span>
                    <span className="mt-1.5 block max-w-sm text-[13px] leading-6 sm:text-sm sm:leading-7">
                      {ADDRESS}
                    </span>
                    <span className="mt-3 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] sm:text-[11px]">
                      Get directions
                      <Icon icon="solar:arrow-up-right-linear" width={15} height={15} />
                    </span>
                  </span>
                </a>
              </div>

              {/* SOCIAL LINKS */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 sm:mt-9">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/45 sm:text-[11px]">
                    Follow our world
                  </p>
                  <p className="mt-1.5 text-xs text-black/45">
                    A little more of House Of Orive.
                  </p>
                </div>
                <div className="flex gap-2.5">
                  <a
                    href="https://www.instagram.com/houseoforive"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="House Of Orive on Instagram"
                    className="flex h-11 w-11 items-center justify-center border border-black/15 transition-colors duration-300 hover:bg-black hover:text-white"
                  >
                    <Icon icon="mdi:instagram" width={20} height={20} />
                  </a>
                  <a
                    href="https://www.facebook.com/people/Houseoforive/61592099355373/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="House Of Orive on Facebook"
                    className="flex h-11 w-11 items-center justify-center border border-black/15 transition-colors duration-300 hover:bg-black hover:text-white"
                  >
                    <Icon icon="mdi:facebook" width={20} height={20} />
                  </a>
                </div>
              </div>
            </div>

            {/* CONTACT FORM */}
            <div className="min-w-0">
              <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/40 sm:text-[11px] sm:tracking-[0.24em]">
                    Write to us
                  </p>
                  <h2 className="mt-2.5 font-serif text-3xl tracking-[-0.04em] sm:mt-3 sm:text-4xl">
                    Send a message.
                  </h2>
                </div>
                <span className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center border border-black/10 bg-[#faf9f6] sm:h-11 sm:w-11">
                  <Icon
                    icon="solar:letter-opened-linear"
                    width={23}
                    height={23}
                    className="text-black/55"
                  />
                </span>
              </div>

              {submitted ? (
                <div className="flex min-h-[360px] items-center justify-center border border-black/10 bg-[#faf9f6] px-5 py-12 text-center sm:min-h-[480px] sm:px-10">
                  <div className="max-w-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-black text-white">
                      <Icon icon="solar:check-linear" width={27} height={27} />
                    </div>
                    <h3 className="mt-6 font-serif text-3xl sm:mt-7">
                      Thank You.
                    </h3>
                    <p className="mt-3 text-[13px] leading-6 text-black/55 sm:mt-4 sm:text-sm sm:leading-7">
                      Your form has been submitted. Our team will be happy to
                      assist you.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-7 min-h-11 border-b border-black pb-2 text-[10px] font-semibold uppercase tracking-[0.17em] sm:mt-8 sm:text-[11px]"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="border border-black/10 bg-[#faf9f6] p-4 sm:p-7 lg:p-9"
                >
                  <div className="grid gap-5 sm:grid-cols-2 sm:gap-5">
                    <div className="min-w-0">
                      <label htmlFor="contact-name" className={labelClassName}>
                        Your name <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        autoComplete="name"
                        required
                        placeholder="Enter your name"
                        className={inputClassName}
                      />
                    </div>
                    <div className="min-w-0">
                      <label htmlFor="contact-phone" className={labelClassName}>
                        Phone number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        placeholder="Enter your phone number"
                        className={inputClassName}
                      />
                    </div>
                  </div>

                  <div className="mt-5 sm:mt-6">
                    <label htmlFor="contact-email" className={labelClassName}>
                      Email address <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      placeholder="Enter your email address"
                      className={inputClassName}
                    />
                  </div>

                  <div className="mt-5 sm:mt-6">
                    <label htmlFor="contact-subject" className={labelClassName}>
                      How can we help? <span aria-hidden="true">*</span>
                    </label>
                    <select
                      id="contact-subject"
                      name="subject"
                      required
                      defaultValue=""
                      className={`${inputClassName} appearance-none`}
                    >
                      <option value="" disabled>
                        Select an enquiry
                      </option>
                      <option value="order">Order Enquiry</option>
                      <option value="product">Product Enquiry</option>
                      <option value="return">Return / Exchange</option>
                      <option value="delivery">Shipping / Delivery</option>
                      <option value="general">General Enquiry</option>
                    </select>
                  </div>

                  <div className="mt-5 sm:mt-6">
                    <label htmlFor="contact-message" className={labelClassName}>
                      Your message <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={5}
                      placeholder="Tell us how we can help..."
                      className="min-h-[140px] w-full resize-y rounded-none border border-black/10 bg-white px-4 py-3 text-[16px] leading-7 text-black outline-none transition duration-200 placeholder:text-black/35 hover:border-black/25 focus:border-black focus:ring-2 focus:ring-black/5 sm:text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="group mt-6 flex min-h-[54px] w-full items-center justify-center gap-3 bg-black px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-black/80 active:scale-[0.99] sm:mt-7 sm:min-h-14 sm:text-[11px]"
                  >
                    Send your message
                    <Icon
                      icon="solar:arrow-right-up-linear"
                      width={18}
                      height={18}
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>

                  <p className="mt-4 text-center text-[10px] leading-5 text-black/40 sm:text-[11px]">
                    We appreciate you reaching out to House Of Orive.
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* LOCATION MAP */}
        <section className="bg-[#faf9f6]">
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-16 lg:py-20">
            <div className="mb-6 flex flex-col gap-5 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-black/40" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/45 sm:text-[11px] sm:tracking-[0.24em]">
                    Find our location
                  </p>
                </div>
                <h2 className="mt-4 font-serif text-3xl leading-tight tracking-[-0.04em] sm:mt-5 sm:text-5xl">
                  Visit House Of Orive.
                </h2>
                <p className="mt-3 flex items-start gap-2 text-[12px] leading-6 text-black/55 sm:mt-4 sm:text-sm sm:leading-7">
                  <Icon
                    icon="solar:map-point-linear"
                    width={17}
                    height={17}
                    className="mt-1 shrink-0"
                  />
                  <span>{ADDRESS}</span>
                </p>
              </div>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-fit items-center gap-3 border-b border-black pb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition-opacity hover:opacity-55 sm:text-[11px]"
              >
                Open Google Maps
                <Icon icon="solar:arrow-up-right-linear" width={17} height={17} />
              </a>
            </div>

            <div className="relative h-[300px] overflow-hidden border border-black/10 bg-[#e9e7e1] sm:h-[380px] lg:h-[460px]">
              <iframe
                src={mapUrl}
                title={`House Of Orive location: ${ADDRESS}`}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="pointer-events-none absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] border border-black/5 bg-white/95 p-3 shadow-sm sm:bottom-6 sm:left-6 sm:p-5">
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <Icon
                    icon="solar:map-point-bold"
                    width={19}
                    height={19}
                    className="mt-0.5 shrink-0"
                  />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.15em] sm:text-[11px]">
                      House Of Orive
                    </p>
                    <p className="mt-1 max-w-xs text-[10px] leading-4 text-black/55 sm:text-xs sm:leading-5">
                      {ADDRESS}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL COLLECTION SECTION */}
        <section className="border-t border-black/10 bg-white">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-11 sm:px-8 sm:py-14 md:flex-row md:items-center lg:px-16 lg:py-16">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/40 sm:text-[11px] sm:tracking-[0.24em]">
                The House Of Orive Experience
              </p>
              <h2 className="mt-3 font-serif text-[1.8rem] leading-tight tracking-[-0.04em] sm:text-4xl">
                Discover your next favourite.
              </h2>
              <p className="mt-2.5 max-w-lg text-[13px] leading-6 text-black/55 sm:mt-3 sm:text-sm">
                Explore pieces chosen to make everyday dressing feel special.
              </p>
            </div>

            <Link
              href="/products"
              className="group inline-flex min-h-12 w-full items-center justify-center gap-4 border border-black px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.17em] transition-colors duration-300 hover:bg-black hover:text-white sm:w-fit sm:text-[11px]"
            >
              Explore collection
              <Icon
                icon="solar:arrow-right-up-linear"
                width={17}
                height={17}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
