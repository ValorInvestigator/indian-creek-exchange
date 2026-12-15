"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ELGIN_YARD_ORIGIN,
  getDeliveryRouteByCitySlug,
  lookupDeliveryRoute,
  type DeliveryRouteInfo,
} from "@/lib/delivery-planner";
import { TRACKED_PHONE_NUMBER } from "@/lib/conversions";
import { cn } from "@/lib/utils";

const QUICK_TOWNS = [
  { label: "La Grande", query: "La Grande" },
  { label: "Enterprise", query: "Enterprise" },
  { label: "Joseph", query: "Joseph" },
  { label: "Baker City", query: "Baker City" },
  { label: "Pendleton", query: "Pendleton" },
  { label: "Walla Walla", query: "Walla Walla" },
  { label: "Hermiston", query: "Hermiston" },
  { label: "Tri-Cities", query: "Tri-Cities" },
] as const;

export interface DeliveryPlannerCardProps {
  initialCitySlug?: string;
  initialQuery?: string;
  compact?: boolean;
  onSelectLocation?: (locationLabel: string, route: DeliveryRouteInfo) => void;
  className?: string;
}

export default function DeliveryPlannerCard({
  initialCitySlug,
  initialQuery,
  compact = false,
  onSelectLocation,
  className,
}: DeliveryPlannerCardProps) {
  const [query, setQuery] = useState<string>(() => {
    if (initialQuery?.trim()) return initialQuery.trim();
    if (initialCitySlug) {
      const matched = getDeliveryRouteByCitySlug(initialCitySlug);
      if (matched) return matched.town;
    }
    return "";
  });

  const matchedRoute = useMemo(() => {
    if (!query.trim()) return null;
    return lookupDeliveryRoute(query);
  }, [query]);

  const hasUnmatchedQuery = query.trim().length >= 2 && !matchedRoute;

  return (
    <div
      className={cn(
        "rounded-xl border border-forest-200 bg-white shadow-sm",
        compact ? "p-4 sm:p-5" : "p-5 sm:p-7",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <p className="font-[family-name:var(--font-heading)] text-xs font-bold tracking-widest uppercase text-amber-700">
            Distance &amp; Delivery Route Planner
          </p>
          <h3
            className={cn(
              "font-[family-name:var(--font-heading)] font-bold uppercase tracking-wide text-forest-900",
              compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
            )}
          >
            Check Miles &amp; Flatbed Guidance From Elgin
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-forest-700 bg-forest-50 border border-forest-200 px-3 py-1 rounded-full self-start sm:self-center">
          <svg
            className="w-3.5 h-3.5 text-amber-600 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          Origin: {ELGIN_YARD_ORIGIN.address}
        </span>
      </div>

      {/* Search input */}
      <div className="relative">
        <label htmlFor="delivery-planner-input" className="sr-only">
          Enter Eastern Oregon or SE Washington town or 5-digit ZIP code
        </label>
        <input
          id="delivery-planner-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter town or 5-digit ZIP (e.g., La Grande, 99362, Joseph, Kennewick)..."
          className="w-full rounded-lg border border-gray-300 bg-offwhite px-4 py-2.5 pr-10 text-sm text-charcoal placeholder:text-gray-500 focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear town or ZIP search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-charcoal p-1 cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Quick popular town chips */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {QUICK_TOWNS.map((chip) => {
          const isSelected =
            matchedRoute?.town.toLowerCase().includes(chip.label.toLowerCase()) ??
            false;
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => setQuery(chip.query)}
              className={cn(
                "px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer border",
                isSelected
                  ? "bg-forest-800 text-white border-forest-800"
                  : "bg-wood-50 text-forest-900 border-wood-200 hover:bg-wood-100"
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Matched route details */}
      {matchedRoute && (
        <div className="mt-4 rounded-xl border border-forest-200 bg-forest-50/70 p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest-200/80 pb-3">
            <div>
              <h4 className="font-[family-name:var(--font-heading)] text-lg sm:text-xl font-bold text-forest-900 uppercase tracking-wide">
                {matchedRoute.town}, {matchedRoute.state}
              </h4>
              <p className="text-xs text-forest-700">
                {matchedRoute.county} &middot; ZIP{" "}
                {matchedRoute.zips.join(", ")}
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-forest-800 px-3 py-1 text-xs font-semibold text-amber-300">
              {matchedRoute.zoneLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg bg-white border border-forest-100 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Approx. Road Distance
              </p>
              <p className="mt-0.5 font-[family-name:var(--font-heading)] text-lg font-bold text-forest-900">
                {matchedRoute.roadMiles === 0
                  ? "Elgin Local Yard"
                  : `${matchedRoute.roadMiles} miles`}
              </p>
              {matchedRoute.altRoadMiles && (
                <p className="text-[11px] text-gray-600 mt-0.5">
                  ({matchedRoute.altRoadMiles} mi via I-84 flatbed corridor)
                </p>
              )}
            </div>

            <div className="rounded-lg bg-white border border-forest-100 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Est. Drive Time
              </p>
              <p className="mt-0.5 font-[family-name:var(--font-heading)] text-lg font-bold text-forest-900">
                {matchedRoute.driveTime}
              </p>
            </div>

            <div className="rounded-lg bg-white border border-forest-100 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Highway Corridor
              </p>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-charcoal leading-snug">
                {matchedRoute.corridor}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="rounded-lg bg-white border border-gray-200 p-3">
              <p className="font-[family-name:var(--font-heading)] text-xs font-bold uppercase tracking-wider text-forest-800 mb-1">
                Will-Call Yard Pickup
              </p>
              <p className="text-gray-700 leading-relaxed">
                {matchedRoute.pickupGuidance}
              </p>
            </div>
            <div className="rounded-lg bg-white border border-gray-200 p-3">
              <p className="font-[family-name:var(--font-heading)] text-xs font-bold uppercase tracking-wider text-forest-800 mb-1">
                Scheduled Flatbed Delivery
              </p>
              <p className="text-gray-700 leading-relaxed">
                {matchedRoute.flatbedGuidance}
              </p>
            </div>
          </div>

          {matchedRoute.seasonalNote && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 leading-relaxed">
              <strong className="font-semibold">
                Mountain Pass &amp; Flatbed Note:
              </strong>{" "}
              {matchedRoute.seasonalNote}
            </div>
          )}

          <p className="text-xs text-gray-600 leading-relaxed">
            Flatbed freight is quoted directly alongside your material takeoff
            based on bundle weight, board lengths, offload access, and regional
            truck scheduling &mdash; never guessed or marked up.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {onSelectLocation ? (
              <button
                type="button"
                onClick={() =>
                  onSelectLocation(
                    `${matchedRoute.town}, ${matchedRoute.state}`,
                    matchedRoute
                  )
                }
                className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-4 py-2 rounded-lg font-[family-name:var(--font-heading)] text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors cursor-pointer"
              >
                Use {matchedRoute.town}, {matchedRoute.state} for Delivery
              </button>
            ) : (
              <Link
                href={`/quote?delivery=${encodeURIComponent(
                  `${matchedRoute.town}, ${matchedRoute.state}`
                )}`}
                className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 px-4 py-2 rounded-lg font-[family-name:var(--font-heading)] text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors"
              >
                Quote Delivery to {matchedRoute.town}
              </Link>
            )}
            <a
              href="tel:+15418051190"
              className="inline-flex items-center gap-1.5 border border-forest-700 text-forest-900 hover:bg-forest-800 hover:text-white px-3.5 py-2 rounded-lg font-[family-name:var(--font-heading)] text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors"
            >
              Call {TRACKED_PHONE_NUMBER}
            </a>
          </div>
        </div>
      )}

      {/* Unmatched query guidance */}
      {hasUnmatchedQuery && (
        <div className="mt-4 rounded-xl border border-wood-200 bg-wood-50 p-4 text-xs sm:text-sm text-charcoal space-y-2">
          <p className="font-semibold text-forest-900">
            Custom Regional Freight Across Oregon, Washington &amp; Idaho
          </p>
          <p className="text-gray-700 leading-relaxed">
            We coordinate flatbed delivery beyond our standard 30-town directory
            on full fencing, decking, siding, and cabin packages. Enter your
            town or ZIP on your quote request or call our Elgin yard at{" "}
            <a
              href="tel:+15418051190"
              className="font-bold text-forest-800 underline underline-offset-2 hover:text-amber-700"
            >
              {TRACKED_PHONE_NUMBER}
            </a>{" "}
            for direct delivery scheduling.
          </p>
        </div>
      )}
    </div>
  );
}
