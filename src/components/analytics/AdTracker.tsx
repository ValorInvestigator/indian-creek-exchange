"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  persistAttributionFromUrl,
  refreshCallConversionSwap,
} from "@/lib/conversions";

export default function AdTracker() {
  const pathname = usePathname();

  useEffect(() => {
    persistAttributionFromUrl();
    refreshCallConversionSwap();
  }, [pathname]);

  return null;
}
