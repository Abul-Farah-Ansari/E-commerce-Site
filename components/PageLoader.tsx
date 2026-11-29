"use client";

import { useEffect, useState } from "react";

export default function PageLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const startedAt = Date.now();
    let hideTimer: number | undefined;

    const hideLoader = () => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, 900 - elapsed);

      hideTimer = window.setTimeout(() => {
        setVisible(false);
      }, remaining);
    };

    if (document.readyState === "complete") {
      hideLoader();
    } else {
      window.addEventListener("load", hideLoader, { once: true });
    }

    return () => {
      window.removeEventListener("load", hideLoader);
      if (hideTimer !== undefined) {
        window.clearTimeout(hideTimer);
      }
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="orive-loader"
      role="status"
      aria-label="Loading House of Orive"
    >
      <div className="orive-loader__content">
        <p className="orive-loader__brand">HOUSE OF ORIVE</p>
        <span className="orive-loader__tagline">A considered way to dress.</span>

        <div className="orive-loader__track" aria-hidden="true">
          <span className="orive-loader__progress" />
        </div>
      </div>

      <style jsx>{`
        .orive-loader {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: grid;
          place-items: center;
          background: #fff;
          color: #111;
        }

        .orive-loader__content {
          width: min(260px, calc(100% - 48px));
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .orive-loader__brand {
          margin: 0;
          font-family: var(--font-bodoni, Georgia, serif);
          font-size: clamp(23px, 4vw, 30px);
          font-weight: 400;
          letter-spacing: 0.16em;
          line-height: 1.2;
          white-space: nowrap;
        }

        .orive-loader__tagline {
          margin-top: 11px;
          color: #777;
          font-family: var(--font-dm-sans, Arial, sans-serif);
          font-size: 9px;
          font-weight: 400;
          letter-spacing: 0.12em;
        }

        .orive-loader__track {
          position: relative;
          width: 100%;
          height: 1px;
          margin-top: 34px;
          overflow: hidden;
          background: #e7e7e7;
        }

        .orive-loader__progress {
          position: absolute;
          top: 0;
          left: 0;
          width: 34%;
          height: 100%;
          background: #171717;
          animation: orive-loading 1.25s ease-in-out infinite;
        }

        @keyframes orive-loading {
          0% {
            transform: translateX(-110%);
          }
          100% {
            transform: translateX(310%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .orive-loader__progress {
            animation: none;
            left: 33%;
          }
        }
      `}</style>
    </div>
  );
}
