"use client";

import { useEffect, useRef } from "react";
import { clientEnv } from "@/config/env";
import { isMainnetNetwork } from "@/lib/stellar/is-mainnet";

export function DemoBanner() {
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const banner = bannerRef.current;
    if (!banner) return;

    const updateBannerHeight = () => {
      document.documentElement.style.setProperty(
        "--demo-banner-height",
        `${banner.offsetHeight}px`,
      );
    };

    updateBannerHeight();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateBannerHeight);
      return () => {
        window.removeEventListener("resize", updateBannerHeight);
        document.documentElement.style.removeProperty("--demo-banner-height");
      };
    }

    const resizeObserver = new ResizeObserver(updateBannerHeight);
    resizeObserver.observe(banner);
    return () => {
      resizeObserver.disconnect();
      document.documentElement.style.removeProperty("--demo-banner-height");
    };
  }, []);

  if (clientEnv.NEXT_PUBLIC_DEMO_MODE !== "true") return null;

  // The banner must never assume the network: a production build without an
  // explicit NEXT_PUBLIC_TRUSTLESS_NETWORK runs on mainnet and moves real USDC.
  const mainnet = isMainnetNetwork();

  return (
    <div
      ref={bannerRef}
      role="note"
      className="sticky top-0 z-40 bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-200"
    >
      You&apos;re viewing SafeTrust with <strong>demo listings</strong>.{" "}
      {mainnet ? (
        <>
          Bookings and payments use the Stellar <strong>mainnet</strong> — real
          USDC.
        </>
      ) : (
        <>
          Bookings and payments use the Stellar <strong>testnet</strong> — test
          money only.
        </>
      )}
    </div>
  );
}
