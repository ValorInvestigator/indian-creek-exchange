"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  persistAttributionFromUrl,
  refreshCallConversionSwap,
} from "@/lib/conversions";

export default function AdTracker() {
  const pathname = usePathname();
  const hasMountedRef = useRef(false);

  useEffect(() => {
    persistAttributionFromUrl();
    if (hasMountedRef.current) {
      refreshCallConversionSwap();
    } else {
      hasMountedRef.current = true;
    }
  }, [pathname]);

  return null;
}
