"use client";

import { useRef } from "react";
import { Icon } from "@iconify/react";

const testimonials = [
  {
    name: "Aarav Mehta",
    role: "Verified Customer",
    initials: "AM",
    review:
      "The quality is genuinely impressive. Everything feels premium, from the packaging to the product itself. Definitely ordering again.",
  },
  {
    name: "Sanya Kapoor",
    role: "Verified Customer",
    initials: "SK",
    review:
      "I loved the overall shopping experience. The clothes look exactly like the pictures and the delivery was surprisingly quick.",
  },
  {
    name: "Rohan Sharma",
    role: "Verified Customer",
    initials: "RS",
    review:
      "Simple designs, great quality and very comfortable. This has quickly become one of my favourite places to shop.",
  },
];

export default function Testimonials() {
  const sliderRef = useRef<HTMLDivElement>(null);

  const moveSlider = (direction: "left" | "right") => {
    const slider = sliderRef.current;
    if (!slider) return;

    const card = slider.querySelector<HTMLElement>(".testimonial-card");
    const gap = 16;
    const distance = card ? card.offsetWidth + gap : slider.clientWidth;
    slider.scrollBy({ left: direction === "right" ? distance : -distance, behavior: "auto" });
  };

  return (
    <section className="testimonials-section">
      <div className="testimonials-container">
        <div className="testimonials-header">
          <div className="testimonials-heading-left">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              <span>Customer Stories</span>
            </div>
            <h2 className="testimonials-title">
              Loved by our <span>customers.</span>
            </h2>
          </div>

          <div className="testimonials-heading-right">
            <p className="testimonials-description">
              Real experiences from customers who have made our collection part
              of their everyday style.
            </p>
            <div className="rating-overview">
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Icon key={star} icon="solar:star-bold" width="14" height="14" />
                ))}
              </div>
              <span>5.0 Customer Rating</span>
            </div>
          </div>

          <div className="slider-controls" aria-label="Testimonial navigation">
            <button type="button" onClick={() => moveSlider("left")} aria-label="Previous testimonials">
              <Icon icon="solar:arrow-left-linear" width="19" height="19" />
            </button>
            <button type="button" onClick={() => moveSlider("right")} aria-label="Next testimonials">
              <Icon icon="solar:arrow-right-linear" width="19" height="19" />
            </button>
          </div>
        </div>

        <div className="testimonials-grid" ref={sliderRef}>
          {testimonials.map((testimonial, index) => (
            <article key={testimonial.name} className="testimonial-card">
              <div className="testimonial-top">
                <span className="testimonial-number">0{index + 1}</span>
                <div className="testimonial-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Icon key={star} icon="solar:star-bold" width="14" height="14" />
                  ))}
                </div>
              </div>

              <div className="testimonial-quote-mark">“</div>
              <p className="testimonial-review">{testimonial.review}</p>

              <div className="testimonial-customer">
                <div className="testimonial-avatar">{testimonial.initials}</div>
                <div className="testimonial-customer-info">
                  <div className="testimonial-name">{testimonial.name}</div>
                  <div className="testimonial-role">
                    <Icon icon="solar:verified-check-bold" width="12" height="12" />
                    {testimonial.role}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="review-summary">
          <Icon icon="solar:verified-check-bold" width="17" height="17" />
          <span className="summary-title">Trusted by customers who value quality.</span>
          <span className="summary-divider" />
          <span className="summary-subtitle">Timeless style. Premium experience.</span>
        </div>
      </div>

      <style jsx>{`
        .testimonials-section {
          width: 100%;
          padding: 48px 0;
          background: #FAF8F5;
          border-bottom: 1px solid #eeeeec;
        }

        .testimonials-container {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: 0 32px;
        }

        .testimonials-header {
          display: flex;
          align-items: flex-end;
          gap: 28px;
          margin-bottom: 26px;
        }

        .testimonials-heading-left { flex: 1; min-width: 0; }
        .eyebrow {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 10px;
          color: #777;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: .18em;
          text-transform: uppercase;
        }
        .eyebrow-line { width: 25px; height: 1px; background: #111; }
        .testimonials-title {
          margin: 0;
          color: #111;
          font-size: clamp(30px, 3.4vw, 43px);
          line-height: 1.05;
          font-weight: 600;
          letter-spacing: -.05em;
        }
        .testimonials-title span { color: #898985; }
        .testimonials-heading-right { width: 300px; flex: 0 0 300px; }
        .testimonials-description { margin: 0; color: #666; font-size: 12px; line-height: 1.6; }
        .rating-overview { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid #e9e7e2; color: #777; font-size: 11px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; }
        .rating-stars, .testimonial-stars { display: flex; align-items: center; gap: 2px; color: #111; }

        .slider-controls { display: flex; gap: 8px; flex: 0 0 auto; }
        .slider-controls button {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          padding: 0;
          border: 1px solid #d9d7d2;
          border-radius: 50%;
          background: transparent;
          color: #111;
          cursor: pointer;
        }

        .testimonials-grid {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          overflow-y: hidden;
          scroll-snap-type: x mandatory;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .testimonials-grid::-webkit-scrollbar { display: none; }
        .testimonial-card {
          display: flex;
          flex: 0 0 calc((100% - 16px) / 2);
          flex-direction: column;
          min-width: 0;
          min-height: 245px;
          padding: 22px 24px;
          border: 1px solid #eeece7;
          border-radius: 14px;
          background: #f6f6f4;
          scroll-snap-align: start;
        }
        .testimonial-top { display: flex; align-items: center; justify-content: space-between; }
        .testimonial-number { color: #aaa; font-size: 11px; font-weight: 600; letter-spacing: .14em; }
        .testimonial-quote-mark { height: 31px; margin-top: 14px; color: #111; font-family: var(--font-display); font-size: 54px; line-height: .8; }
        .testimonial-review { margin: 8px 0 0; color: #333; font-size: 13px; line-height: 1.65; }
        .testimonial-customer { display: flex; align-items: center; gap: 10px; margin-top: auto; padding-top: 20px; }
        .testimonial-avatar { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; min-width: 36px; border-radius: 50%; background: #111; color: #fff; font-size: 11px; font-weight: 600; }
        .testimonial-name { color: #111; font-size: 12px; font-weight: 600; }
        .testimonial-role { display: flex; align-items: center; gap: 4px; margin-top: 3px; color: #858582; font-size: 11px; letter-spacing: .1em; text-transform: uppercase; }

        .review-summary { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 20px; padding: 13px 18px; border: 1px solid #e9e9e7; border-radius: 11px; color: #111; }
        .summary-title { color: #222; font-size: 11px; font-weight: 600; }
        .summary-divider { width: 1px; height: 12px; background: #d8d8d5; }
        .summary-subtitle { color: #8a8a87; font-size: 12px; }

        @media (max-width: 760px) {
          .testimonials-section { padding: 36px 0; }
          .testimonials-container { padding: 0 18px; }
          .testimonials-header { display: grid; grid-template-columns: 1fr auto; gap: 14px; margin-bottom: 20px; }
          .testimonials-heading-left { grid-column: 1 / -1; }
          .testimonials-title { font-size: 32px; }
          .testimonials-heading-right { width: auto; flex: initial; }
          .testimonials-description { font-size: 12px; }
          .rating-overview { margin-top: 9px; padding-top: 8px; font-size: 11px; }
          .slider-controls { align-self: end; }
          .slider-controls button { width: 32px; height: 32px; }
          .testimonials-grid { gap: 12px; }
          .testimonial-card { flex-basis: 86%; min-height: 225px; padding: 19px; }
          .testimonial-review { font-size: 12px; }
          .review-summary { flex-wrap: wrap; gap: 7px; margin-top: 15px; padding: 12px; text-align: center; }
          .summary-title, .summary-subtitle { font-size: 11px; }
        }

        @media (max-width: 380px) {
          .testimonials-title { font-size: 28px; }
          .testimonials-container { padding: 0 14px; }
          .testimonial-card { flex-basis: 90%; }
          .summary-divider { display: none; }
        }
      `}</style>
    </section>
  );
}
