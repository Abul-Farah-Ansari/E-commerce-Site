"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useCart } from "@/components/CartContext";

/**
 * Returns a guard for cart actions. When nobody is signed in it sends the
 * shopper to /login with a redirect back to this page and returns false.
 */
export function useLoginGate() {
  const { isLoggedOut } = useCart();
  const router = useRouter();
  const pathname = usePathname();

  return useCallback(() => {
    if (!isLoggedOut) return true;

    const here = `${pathname}${typeof window !== "undefined" ? window.location.search : ""}`;
    router.push(`/login?redirect=${encodeURIComponent(here)}`);
    return false;
  }, [isLoggedOut, pathname, router]);
}
