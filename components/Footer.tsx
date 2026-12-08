
"use client";

import Link from "next/link";
import Image from "next/image";
import { Icon } from "@iconify/react";
import footerLogo from "@/public/Orive Boutique Fashion Logo.png";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          {/* BRAND */}
          <div className="footer-brand">
            <Link href="/" className="footer-logo-space">
              <Image
                src={footerLogo}
                alt="House of Orive"
                className="footer-logo"
                sizes="180px"
              />
            </Link>

            <p className="footer-description">
              Discover timeless styles, refined essentials and effortless
              fashion designed for everyday living.
            </p>

            {/* SOCIAL */}
            <div className="footer-social">
              <a
                href="https://www.instagram.com/houseoforive?stkn=MXFjOXY5YzhpN3YzcQ=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="House of Orive on Instagram"
              >
                <Icon icon="mdi:instagram" width="18" height="18" />
              </a>

              <a
                href="https://www.facebook.com/share/1MmhivAx9t/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="House of Orive on Facebook"
              >
                <Icon icon="mdi:facebook" width="18" height="18" />
              </a>
            </div>
          </div>

          {/* SHOP */}
          <div className="footer-column">
            <h3 className="footer-heading">Shop</h3>

            <div className="footer-links">
              <Link href="/products">All Products</Link>
              <Link href="/categories/women">Women</Link>
            </div>
          </div>

          {/* INFORMATION */}
          <div className="footer-column">
            <h3 className="footer-heading">Information</h3>

            <div className="footer-links">
              <Link href="/about">About Us</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/shipping-policy">Shipping Policy</Link>
              <Link href="/return-refund-policy">
                Return &amp; Refund Policy
              </Link>
            </div>
          </div>

          {/* CONTACT */}
          <div className="footer-contact">
            <h3 className="footer-heading">Get In Touch</h3>

            <div className="contact-list">
              <a href="tel:+918448658341" className="contact-item">
                <span className="contact-icon">
                  <Icon
                    icon="solar:phone-linear"
                    width="18"
                    height="18"
                  />
                </span>

                <span className="contact-text">
                  <small>Call Us</small>
                  <strong>+91 84486 58341</strong>
                </span>
              </a>

              <a
                href="mailto:contact@houseoforive.in"
                className="contact-item"
              >
                <span className="contact-icon">
                  <Icon
                    icon="solar:letter-linear"
                    width="18"
                    height="18"
                  />
                </span>

                <span className="contact-text">
                  <small>Email Us</small>
                  <strong>contact@houseoforive.in</strong>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* DIVIDER */}
        <div className="footer-divider" />

        {/* COPYRIGHT AND LEGAL LINKS */}
        <div className="footer-bottom">
          <p className="copyright">
            © 2026 House of Orive. All rights reserved.
          </p>

          <nav
            className="footer-bottom-links"
            aria-label="Legal and accessibility links"
          >
            <Link href="/privacy-policy">Privacy Policy</Link>

            <span
              className="footer-bottom-separator"
              aria-hidden="true"
            >
              |
            </span>

            <Link href="/cookies-policy">Cookies Policy</Link>

            <span
              className="footer-bottom-separator"
              aria-hidden="true"
            >
              |
            </span>

            <Link href="/terms-and-conditions">
              Terms and Conditions
            </Link>

            <span
              className="footer-bottom-separator"
              aria-hidden="true"
            >
              |
            </span>

            <Link href="/accessibility">Website Accessibility</Link>
          </nav>
        </div>

        {/* ZAIB INFOTECH CREDIT */}
        <div className="footer-credit">
          <span>Made with care by</span>

          <a
            href="https://zaibinfotech.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-credit-brand"
            aria-label="Visit Zaib Infotech website"
          >
            Zaib Infotech
          </a>
        </div>
      </div>

      <style jsx>{`
        .footer {
          position: relative;
          isolation: isolate;
          width: 100%;
          overflow: hidden;
          background: #050505;
          color: #f5f5f5;
        }

        .footer::before {
          content: "";
          position: absolute;
          inset: 0 0 auto;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.3), transparent);
          pointer-events: none;
        }

        .footer-container {
          position: relative;
          width: min(100%, 1500px);
          margin: 0 auto;
          padding: 76px 56px 24px;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: minmax(250px, 1.8fr) minmax(120px, .8fr) minmax(170px, 1fr) minmax(220px, 1.25fr);
          gap: clamp(28px, 4vw, 66px);
          align-items: start;
        }

        .footer-brand,
        .footer-column,
        .footer-contact {
          min-width: 0;
        }

        .footer-brand :global(.footer-logo-space) {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          width: 190px;
          height: 74px;
          margin: 0 0 19px;
          text-decoration: none;
        }

        .footer-brand :global(.footer-logo) {
          display: block;
          width: auto;
          height: auto;
          max-width: 180px;
          max-height: 68px;
          object-fit: contain;
        }

        .footer-brand-name {
          display: inline-block;
          color: #ffffff;
          font-family: var(--font-display);
          font-size: clamp(25px, 2vw, 31px);
          font-weight: 500;
          line-height: 1.08;
          letter-spacing: .075em;
          text-decoration: none;
        }

        .footer-description {
          max-width: 340px;
          margin: 16px 0 0;
          color: #929292;
          font-size: 13px;
          line-height: 1.9;
          letter-spacing: .015em;
        }

        .footer-social {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 25px;
        }

        .footer-social a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: 1px solid #353535;
          border-radius: 50%;
          color: #eeeeee;
          background: #0b0b0b;
          text-decoration: none;
          transition: color .25s ease, background .25s ease, border-color .25s ease, transform .25s ease;
        }

        .footer-social a:hover {
          color: #050505;
          background: #ffffff;
          border-color: #ffffff;
          transform: translateY(-3px);
        }

        .footer-heading {
          position: relative;
          margin: 8px 0 24px;
          padding-bottom: 13px;
          color: #ffffff;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: .2em;
          text-transform: uppercase;
        }

        .footer-heading::after {
          content: "";
          position: absolute;
          bottom: 0;
          left: 0;
          width: 27px;
          height: 1px;
          background: #777777;
        }

        .footer-links {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
        }

        .footer-links :global(a) {
          position: relative;
          width: fit-content;
          color: #999999;
          font-size: 13px;
          line-height: 1.5;
          text-decoration: none;
          transition: color .22s ease, transform .22s ease;
        }

        .footer-links :global(a:hover) {
          color: #ffffff;
          transform: translateX(4px);
        }

        .contact-list {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .contact-item {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          color: #ffffff;
          text-decoration: none;
        }

        .contact-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 40px;
          width: 40px;
          height: 40px;
          border: 1px solid #353535;
          border-radius: 50%;
          color: #eeeeee;
          background: #0b0b0b;
          transition: color .22s ease, background .22s ease, border-color .22s ease;
        }

        .contact-item:hover .contact-icon {
          color: #050505;
          background: #ffffff;
          border-color: #ffffff;
        }

        .contact-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 4px;
        }

        .contact-item small {
          color: #777777;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: .16em;
          text-transform: uppercase;
        }

        .contact-item strong {
          color: #dddddd;
          font-size: 12px;
          font-weight: 400;
          line-height: 1.55;
          overflow-wrap: anywhere;
        }

        .footer-divider {
          width: 100%;
          height: 1px;
          margin: 58px 0 23px;
          background: linear-gradient(90deg, #353535, #171717);
        }

        .footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px 28px;
          flex-wrap: wrap;
        }

        .copyright {
          margin: 0;
          color: #777777;
          font-size: 12px;
          line-height: 1.7;
        }

        .footer-bottom-links {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 8px;
          min-width: 0;
        }

        .footer-bottom-links :global(a) {
          color: #999999;
          font-size: 11px;
          line-height: 1.7;
          text-decoration: none;
          transition: color .2s ease;
        }

        .footer-bottom-links :global(a:hover) {
          color: #ffffff;
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        .footer-bottom-separator {
          color: #555555;
          font-size: 11px;
          user-select: none;
        }

        .footer-credit {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 5px;
          margin-top: 22px;
          padding-top: 17px;
          border-top: 1px solid #202020;
          color: #777777;
          font-size: 11px;
          letter-spacing: .06em;
          text-align: center;
        }

        .footer-credit-brand {
          color: #eeeeee;
          font-weight: 600;
          text-decoration: none;
          transition: color .2s ease;
        }

        .footer-credit-brand:hover {
          color: #ffffff;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        @media (min-width: 769px) and (max-width: 1100px) {
          .footer-container { padding: 64px 32px 24px; }
          .footer-grid {
            grid-template-columns: 1.5fr 1fr 1.15fr;
            gap: 42px 34px;
          }
          .footer-brand { grid-column: span 3; }
          .footer-description { max-width: 520px; }
        }

        @media (max-width: 768px) {
          .footer-container { padding: 52px 24px 22px; }
          .footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 38px 25px;
          }
          .footer-brand { grid-column: span 2; }
          .footer-brand :global(.footer-logo-space) {
            width: 175px;
            height: 68px;
            margin-bottom: 14px;
          }
          .footer-brand :global(.footer-logo) { max-width: 165px; max-height: 62px; }
          .footer-description {
            max-width: 440px;
            margin-top: 13px;
            font-size: 12px;
          }
          .footer-social { margin-top: 20px; }
          .footer-heading {
            margin: 3px 0 18px;
            font-size: 11px;
          }
          .footer-links { gap: 12px; }
          .footer-links :global(a) { font-size: 12px; }
          .contact-list { gap: 14px; }
          .contact-icon {
            flex-basis: 36px;
            width: 36px;
            height: 36px;
          }
          .contact-item strong { font-size: 11px; }
          .footer-divider { margin: 42px 0 20px; }
          .footer-bottom {
            align-items: flex-start;
            flex-direction: column;
            gap: 12px;
          }
          .footer-bottom-links {
            justify-content: flex-start;
            gap: 6px;
          }
          .footer-bottom-links :global(a),
          .footer-bottom-separator { font-size: 11px; }
        }

        @media (max-width: 420px) {
          .footer-container { padding: 44px 18px 20px; }
          .footer-grid { gap: 32px 18px; }
          .footer-brand-name { font-size: 23px; }
          .footer-description { font-size: 12px; line-height: 1.8; }
          .footer-heading { font-size: 11px; letter-spacing: .16em; }
          .footer-links { gap: 10px; }
          .footer-links :global(a) { font-size: 11px; }
          .contact-list { gap: 12px; }
          .contact-icon {
            flex-basis: 32px;
            width: 32px;
            height: 32px;
          }
          .contact-icon :global(svg) { width: 16px; height: 16px; }
          .contact-item { gap: 8px; }
          .contact-item small { font-size: 11px; }
          .contact-item strong { font-size: 11px; }
          .footer-divider { margin: 35px 0 17px; }
          .copyright { font-size: 12px; }
          .footer-bottom-links { gap: 4px; }
          .footer-bottom-links :global(a),
          .footer-bottom-separator { font-size: 11px; }
          .footer-credit { font-size: 11px; }
        }

        @media (max-width: 340px) {
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
          .footer-brand,
          .footer-contact { grid-column: auto; }
        }

        @media (prefers-reduced-motion: reduce) {
          .footer-social a,
          .footer-links :global(a),
          .contact-icon,
          .footer-credit-brand,
          .footer-bottom-links :global(a) { transition: none; }
          .footer-social a:hover,
          .footer-links :global(a:hover) { transform: none; }
        }
      `}</style>
    </footer>
  );
}
