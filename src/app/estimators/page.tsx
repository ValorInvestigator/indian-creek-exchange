"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  saveEstimatorDraft,
  TRACKED_PHONE_NUMBER,
} from "@/lib/conversions";
import DeliveryPlannerCard from "@/components/ui/DeliveryPlannerCard";

type TabId = "deck" | "fence" | "siding" | "board";

interface MaterialItem {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  detail?: string;
}

interface AlertNotice {
  tone: "amber" | "forest";
  title: string;
  body: string;
}

const URL_CHANGE_EVENT = "icx-estimators-url-change";

function parseTabParam(raw: string | null): TabId | null {
  if (raw === "deck" || raw === "fence" || raw === "siding" || raw === "board") {
    return raw;
  }
  return null;
}

function subscribeUrlChange(callback: () => void): () => void {
  window.addEventListener("popstate", callback);
  window.addEventListener(URL_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(URL_CHANGE_EVENT, callback);
  };
}

function getClientTabSnapshot(): string {
  const tab = new URLSearchParams(window.location.search).get("tab");
  return parseTabParam(tab) ?? "";
}

function getServerTabSnapshot(): string {
  return "";
}

function SearchParamsNotifier() {
  const searchParams = useSearchParams();
  const serialized = searchParams.toString();

  useEffect(() => {
    window.dispatchEvent(new Event(URL_CHANGE_EVENT));
  }, [serialized]);

  return null;
}

function clamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function parseClamped(raw: string, min: number, max: number, fallback: number): number {
  if (raw.trim() === "") return fallback;
  const parsed = Number(raw);
  return clamp(parsed, min, max, fallback);
}

function formatSummaryForQuote(
  title: string,
  specs: string[],
  items: MaterialItem[]
): string {
  const lines: string[] = [title];
  if (specs.length > 0) {
    lines.push(specs.join(" | "));
  }
  lines.push("");
  lines.push("Estimated Materials:");

  const grouped = groupMaterials(items);
  for (const [category, groupItems] of grouped) {
    lines.push(`\n${category.toUpperCase()}:`);
    for (const item of groupItems) {
      const detailSuffix = item.detail ? ` (${item.detail})` : "";
      lines.push(`- ${item.name}: ${item.quantity.toLocaleString("en-US")} ${item.unit}${detailSuffix}`);
    }
  }

  return lines.join("\n");
}

function groupMaterials(items: MaterialItem[]): [string, MaterialItem[]][] {
  const map = new Map<string, MaterialItem[]>();
  for (const item of items) {
    const existing = map.get(item.category);
    if (existing) {
      existing.push(item);
    } else {
      map.set(item.category, [item]);
    }
  }
  return Array.from(map.entries());
}

function PrinterIcon() {
  return (
    <svg
      className="w-4 h-4 shrink-0"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      className="w-4 h-4 shrink-0"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M14 5l7 7m0 0l-7 7m7-7H3"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg
      className="w-5 h-5 shrink-0 mt-0.5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
      />
    </svg>
  );
}

function EstimateResults({
  title,
  specs,
  items,
  projectType,
  notes,
  alerts = [],
  resultsId,
  disabled = false,
  disabledReason,
}: {
  title: string;
  specs: string[];
  items: MaterialItem[];
  projectType: string;
  notes: string[];
  alerts?: AlertNotice[];
  resultsId: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const router = useRouter();
  const grouped = groupMaterials(items);

  function handleSendToQuote() {
    if (disabled) return;
    const summary = formatSummaryForQuote(title, specs, items);
    saveEstimatorDraft({
      projectType,
      title,
      summary,
    });
    router.push(`/quote?project=${encodeURIComponent(projectType)}&from=estimator`);
  }

  return (
    <div
      id={resultsId}
      className="p-5 sm:p-8 bg-white border-t border-gray-200 print:border-none print:p-0"
    >
      {/* Print-only yard header */}
      <div className="hidden print:block border-b-2 border-forest-800 pb-4 mb-6">
        <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-forest-900 uppercase tracking-wide">
          Indian Creek Exchange &mdash; Material Estimate
        </p>
        <p className="text-sm text-gray-700 mt-1">
          810 Inkwood St, Elgin, OR 97827 &bull; {TRACKED_PHONE_NUMBER} &bull;
          www.indian-creek-exchange.com
        </p>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-3 mb-6">
          {alerts.map((alert) => (
            <div
              key={alert.title}
              className={
                alert.tone === "amber"
                  ? "bg-amber-50 border border-amber-300 rounded-lg p-4 flex gap-3 items-start text-amber-900"
                  : "bg-forest-50 border border-forest-200 rounded-lg p-4 flex gap-3 items-start text-forest-900"
              }
            >
              <span
                className={
                  alert.tone === "amber" ? "text-amber-700" : "text-forest-700"
                }
              >
                <AlertIcon />
              </span>
              <div className="text-sm leading-relaxed">
                <p className="font-bold">{alert.title}</p>
                <p className="mt-1">{alert.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-gray-200 pb-4 mb-6">
        <div>
          <h3 className="font-[family-name:var(--font-heading)] text-xl sm:text-2xl font-bold text-charcoal uppercase tracking-wide">
            {title}
          </h3>
          {specs.length > 0 && (
            <p className="text-sm text-gray-600 mt-1">{specs.join(" • ")}</p>
          )}
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-forest-50 border border-forest-200 px-3 py-1 rounded-full self-start sm:self-auto">
          {items.length} Line Items
        </span>
      </div>

      <div className="space-y-5">
        {grouped.map(([category, categoryItems]) => (
          <div
            key={category}
            className="bg-offwhite rounded-lg p-4 sm:p-5 border border-gray-200 print:bg-white print:break-inside-avoid"
          >
            <h4 className="text-xs font-bold text-forest-800 uppercase tracking-wider mb-3 flex items-center gap-3">
              <span>{category}</span>
              <span className="h-px bg-forest-200 flex-1" aria-hidden="true" />
            </h4>
            <ul className="divide-y divide-gray-200/80">
              {categoryItems.map((item) => (
                <li
                  key={item.name}
                  className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-semibold text-charcoal">
                      {item.name}
                    </span>
                    {item.detail && (
                      <span className="block text-xs text-gray-600 mt-0.5">
                        {item.detail}
                      </span>
                    )}
                  </div>
                  <div className="inline-flex items-baseline gap-1.5 bg-white border border-gray-200 px-3 py-1.5 rounded-md self-start sm:self-auto shrink-0">
                    <span className="font-bold text-forest-900 text-base tabular-nums">
                      {item.quantity.toLocaleString("en-US")}
                    </span>
                    <span className="text-xs font-semibold text-gray-600">
                      {item.unit}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 sm:p-5 bg-forest-50 rounded-lg text-sm text-forest-900 border border-forest-200 leading-relaxed">
        <p className="font-bold mb-2">Elgin Yard Notes:</p>
        <ul className="list-disc list-inside space-y-1.5 text-forest-800">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>

      <div className="mt-8 space-y-2 no-print print:hidden">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={handleSendToQuote}
            disabled={disabled}
            className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-forest-900 font-bold px-7 py-4 rounded-lg text-sm uppercase tracking-wider transition-colors shadow-sm cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Request Quote With This Material List</span>
            <ArrowRightIcon />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 border-2 border-forest-700 text-forest-800 hover:bg-forest-50 font-bold px-5 py-3.5 rounded-lg text-sm uppercase tracking-wider transition-colors cursor-pointer"
          >
            <PrinterIcon />
            <span>Print Material List</span>
          </button>
          <span className="sm:ml-auto text-center text-sm font-medium text-gray-600 py-2">
            Questions? Call{" "}
            <a
              href="tel:+15418051190"
              className="font-bold text-forest-800 hover:text-amber-700 transition-colors"
            >
              {TRACKED_PHONE_NUMBER}
            </a>
          </span>
        </div>
        {disabled && disabledReason && (
          <p role="status" className="text-xs font-semibold text-amber-800">
            {disabledReason}
          </p>
        )}
      </div>
    </div>
  );
}

function DeckEstimator() {
  const [widthInput, setWidthInput] = useState("16");
  const [depthInput, setDepthInput] = useState("12");
  const [heightInput, setHeightInput] = useState("3");
  const [attachedToHouse, setAttachedToHouse] = useState(true);

  const safeWidth = parseClamped(widthInput, 4, 100, 16);
  const safeDepth = parseClamped(depthInput, 4, 60, 12);
  const safeDeckHeight = parseClamped(heightInput, 1, 16, 3);

  const sqft = Math.round(safeWidth * safeDepth);

  // Decking: 5/4x6 cedar, 5.625" actual coverage including 1/8" gap = 0.46875 ft
  // Boards run parallel to house (length = width)
  const deckRows = Math.ceil(safeDepth / 0.46875);
  const deckingLF = Math.ceil(deckRows * safeWidth * 1.1);

  // Joists: 2x8 at 16" O.C. (16/12 ft), running perpendicular to house (length = depth)
  const joistCount = Math.ceil(safeWidth / (16 / 12)) + 1;
  const joistLF = Math.ceil(joistCount * safeDepth * 1.1);

  // Rim / band joists & ledger (width parallel to house)
  const ledgerLF = attachedToHouse ? Math.ceil(safeWidth) : 0;
  const outerRimLF = attachedToHouse
    ? Math.ceil(safeWidth)
    : Math.ceil(safeWidth * 2);

  // Drop beams: 4x10 WRC running parallel to house (dynamic rows based on depth, max ~10 ft span)
  const beamRows = attachedToHouse
    ? Math.max(1, Math.ceil(safeDepth / 10))
    : Math.max(2, Math.ceil(safeDepth / 10) + 1);
  const beamLF = Math.ceil(safeWidth * beamRows * 1.1);

  // Posts: 6x6 spaced max 8 ft along each beam row
  const postsPerRow = Math.ceil(safeWidth / 8) + 1;
  const totalPosts = postsPerRow * beamRows;

  // Above-grade pier-mounted post height (matches concrete pier + post-base bracket anatomy)
  const requiredPostFt = Math.max(2, safeDeckHeight);
  const standardLengths = [8, 10, 12, 14, 16];
  const matchedPostLength = standardLengths.find((len) => len >= requiredPostFt);
  const postLengthLabel = matchedPostLength
    ? `${matchedPostLength} ft stock (cut to ~${requiredPostFt} ft)`
    : `${Math.ceil(requiredPostFt)} ft custom — call mill`;

  // Hardware & concrete
  // Joists sit on top of drop beams (fastened with hurricane ties); ledger-attached decks add ledger hangers
  const joistHangers = attachedToHouse ? joistCount : 0;
  const hurricaneTies = joistCount * beamRows;
  const postBeamBrackets = totalPosts;
  const postBases = totalPosts;
  const deckScrewCount = Math.ceil(sqft * 3.5);
  const deckScrewBoxes = Math.ceil(deckScrewCount / 350);
  const structuralScrews = Math.ceil(
    joistHangers * 10 + hurricaneTies * 8 + postBeamBrackets * 8 + postBases * 6
  );
  const concreteBags = totalPosts * 4; // 4 x 80lb bags per 12" x 36" frost-depth pier footing

  const items: MaterialItem[] = [
    {
      name: "5/4×6 Western Red Cedar Decking",
      quantity: deckingLF,
      unit: "linear ft",
      category: "Lumber & Decking",
      detail: `${deckRows} rows running parallel to house (5.625" coverage incl. 1/8" gap + 10% waste)`,
    },
    {
      name: "2×8 Deck Joists (Cedar)",
      quantity: joistLF,
      unit: "linear ft",
      category: "Lumber & Decking",
      detail: `${joistCount} joists @ 16" O.C. spanning ${safeDepth} ft depth (+ 10% waste)`,
    },
    ...(attachedToHouse
      ? [
          {
            name: "2×8 or 2×10 Ledger Board (house attachment)",
            quantity: ledgerLF,
            unit: "linear ft",
            category: "Lumber & Decking",
          },
          {
            name: "2×8 or 2×10 Outer Rim / Band Joist",
            quantity: outerRimLF,
            unit: "linear ft",
            category: "Lumber & Decking",
          },
        ]
      : [
          {
            name: "2×8 or 2×10 Outer Rim / Band Joists (2 sides)",
            quantity: outerRimLF,
            unit: "linear ft",
            category: "Lumber & Decking",
          },
        ]),
    {
      name: "4×10 Western Red Cedar Drop Beam",
      quantity: beamLF,
      unit: "linear ft",
      category: "Lumber & Decking",
      detail: `${beamRows} beam ${beamRows === 1 ? "row" : "rows"} parallel to house sized for ${safeDepth} ft depth (+ 10% waste)`,
    },
    {
      name: `6×6 Posts (${postLengthLabel})`,
      quantity: totalPosts,
      unit: "posts",
      category: "Lumber & Decking",
      detail: `Above-grade pier-mounted posts (${postsPerRow} per row × ${beamRows} ${beamRows === 1 ? "row" : "rows"}) — set on post base brackets, not direct-buried`,
    },
    ...(attachedToHouse
      ? [
          {
            name: "Ledger Vapor Barrier / Peel-and-Stick Membrane",
            quantity: Math.ceil(safeWidth * 1.5),
            unit: "sq ft",
            category: "Waterproofing",
          },
          {
            name: "Drip-Edge Metal Flashing (over ledger)",
            quantity: Math.ceil(safeWidth),
            unit: "linear ft",
            category: "Waterproofing",
          },
        ]
      : []),
    ...(attachedToHouse
      ? [
          {
            name: "2×8 Joist Hangers (ledger attachment)",
            quantity: joistHangers,
            unit: "hangers",
            category: "Hardware & Fasteners",
            detail: "1 hanger per joist along the house ledger board",
          },
        ]
      : []),
    {
      name: "Hurricane Ties (Seismic / Uplift Clips)",
      quantity: hurricaneTies,
      unit: "ties",
      category: "Hardware & Fasteners",
      detail: `${joistCount} joists × ${beamRows} drop ${beamRows === 1 ? "beam" : "beams"} (fastens joists bearing over drop beams)`,
    },
    {
      name: "Post-to-Beam Saddle Brackets (6×6 to 4×10)",
      quantity: postBeamBrackets,
      unit: "brackets",
      category: "Hardware & Fasteners",
    },
    {
      name: "6×6 Post Base Brackets (above-grade concrete pier mounts)",
      quantity: postBases,
      unit: "brackets",
      category: "Hardware & Fasteners",
    },
    {
      name: "Stainless or Coated Deck Screws (#10 × 2-1/2\")",
      quantity: deckScrewCount,
      unit: `screws (~${deckScrewBoxes} × 350-ct ${deckScrewBoxes === 1 ? "box" : "boxes"})`,
      category: "Hardware & Fasteners",
      detail: "Calculated at ~3.5 screws per sq ft of cedar decking",
    },
    {
      name: "Structural Connector Screws / Nails",
      quantity: structuralScrews,
      unit: "pcs",
      category: "Hardware & Fasteners",
    },
    {
      name: "Concrete Mix (80 lb bags)",
      quantity: concreteBags,
      unit: "bags",
      category: "Concrete & Footings",
      detail: "4 bags per 12\" × 36\" frost-depth concrete pier footing",
    },
  ];

  const alerts: AlertNotice[] = [];
  if (safeDeckHeight >= 2.5) {
    alerts.push({
      tone: "amber",
      title: `Building Code & Guardrail Notice (Deck Height: ${safeDeckHeight} ft / ${Math.round(safeDeckHeight * 12)}")`,
      body: `Decks 30" (2.5 ft) or higher off grade typically require an Oregon / county building permit, 36"–42" tall guardrails (max 4" baluster spacing), and 2×12 stair stringers. Add guardrail posts, pickets, and stair treads to your quote notes so our Elgin yard can price them together.`,
    });
  }
  if (safeDepth > 12) {
    alerts.push({
      tone: "amber",
      title: `Multi-Beam Span Sizing (${beamRows} Drop Beam Rows for ${safeDepth} ft Depth)`,
      body: `Because #2 cedar joists have limited clear spans under Eastern Oregon and Wallowa snow loads, this estimate adds ${beamRows} drop beam rows. Confirm exact beam spacing and joist sizing with your county building department before pouring piers.`,
    });
  }
  if (attachedToHouse) {
    alerts.push({
      tone: "forest",
      title: "Ledger Waterproofing Tip",
      body: "Always install peel-and-stick vapor barrier behind the ledger board and continuous metal drip-edge flashing across the top before laying your first cedar deck board — trapped ledger moisture is the #1 cause of house rim-joist rot.",
    });
  }

  function handleCalculateScroll() {
    setWidthInput(String(safeWidth));
    setDepthInput(String(safeDepth));
    setHeightInput(String(safeDeckHeight));
    const el = document.getElementById("deck-results");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden print:shadow-none print:border-none">
      {/* Header & Inputs */}
      <div className="p-5 sm:p-8 bg-forest-50/60 border-b border-gray-200 no-print print:hidden">
        <div className="mb-6">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
            Cedar Deck Estimator
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Enter your deck footprint and elevation for a structural bill of
            materials sized to Eastern Oregon frost footings and 16&Prime; O.C.
            framing.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div>
            <label
              htmlFor="deck-width"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Width <span className="font-normal text-gray-500">(parallel to house)</span>
            </label>
            <div className="flex items-center">
              <input
                id="deck-width"
                type="number"
                min={4}
                max={100}
                step={1}
                value={widthInput}
                onChange={(e) => setWidthInput(e.target.value)}
                onBlur={() => setWidthInput(String(safeWidth))}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
              />
              <span className="ml-2.5 text-sm font-semibold text-gray-600">ft</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">4&ndash;100 ft</p>
          </div>

          <div>
            <label
              htmlFor="deck-depth"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Depth <span className="font-normal text-gray-500">(out from house)</span>
            </label>
            <div className="flex items-center">
              <input
                id="deck-depth"
                type="number"
                min={4}
                max={60}
                step={1}
                value={depthInput}
                onChange={(e) => setDepthInput(e.target.value)}
                onBlur={() => setDepthInput(String(safeDepth))}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
              />
              <span className="ml-2.5 text-sm font-semibold text-gray-600">ft</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">4&ndash;60 ft</p>
          </div>

          <div>
            <label
              htmlFor="deck-height"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Height Off Ground
            </label>
            <div className="flex items-center">
              <input
                id="deck-height"
                type="number"
                min={1}
                max={16}
                step={0.5}
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                onBlur={() => setHeightInput(String(safeDeckHeight))}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
              />
              <span className="ml-2.5 text-sm font-semibold text-gray-600">ft</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">1&ndash;16 ft (sizes 6&times;6 posts)</p>
          </div>

          <div className="flex flex-col justify-center">
            <label
              htmlFor="deck-attached"
              className="flex items-start gap-3 cursor-pointer bg-white border border-gray-300 rounded-lg p-3 hover:border-forest-500 transition-colors"
            >
              <input
                id="deck-attached"
                type="checkbox"
                checked={attachedToHouse}
                onChange={(e) => setAttachedToHouse(e.target.checked)}
                className="mt-0.5 w-5 h-5 accent-forest-700 rounded border-gray-300 cursor-pointer shrink-0"
              />
              <span className="text-sm leading-tight">
                <strong className="block text-charcoal">Attached to house</strong>
                <span className="text-xs text-gray-500">
                  {attachedToHouse
                    ? `Includes ledger, flashing & ${beamRows} drop ${beamRows === 1 ? "beam" : "beams"}`
                    : `Freestanding: ${beamRows} drop beams & 2 rim joists`}
                </span>
              </span>
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-forest-900 font-medium">
            Deck Footprint:{" "}
            <strong className="tabular-nums">{sqft.toLocaleString("en-US")} sq ft</strong>{" "}
            ({safeWidth}&prime; W &times; {safeDepth}&prime; D &times; {safeDeckHeight}&prime; H)
          </p>
          <button
            type="button"
            onClick={handleCalculateScroll}
            className="bg-forest-700 hover:bg-forest-800 text-white font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase px-7 py-3 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            Jump to Material List
          </button>
        </div>
      </div>

      {/* Nano Banana 3 Deck Framing Anatomy Diagram */}
      <div className="p-5 sm:p-6 bg-offwhite border-b border-gray-200 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
          <p className="text-xs font-bold uppercase tracking-wider text-forest-800">
            Deck Framing Geometry Reference
          </p>
          <p className="text-xs text-gray-600">
            Width runs parallel to the house &bull; Joists span the Depth at 16&Prime; O.C.
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4">
          <Image
            src="/images/diagrams/deck-anatomy.webp"
            alt="Cedar deck anatomy diagram showing width parallel to house, depth out from house, ledger and flashing, 2x8 joists at 16 inches on center, 4x10 cedar drop beam, 6x6 posts on above-grade concrete pier post bases, and 5/4x6 cedar decking"
            width={1600}
            height={900}
            sizes="(max-width: 1024px) 100vw, 960px"
            className="w-full h-auto rounded"
          />
        </div>
      </div>

      <EstimateResults
        resultsId="deck-results"
        title={`Materials for ${safeWidth}' × ${safeDepth}' ${attachedToHouse ? "Attached" : "Freestanding"} Cedar Deck`}
        specs={[
          `${sqft.toLocaleString("en-US")} sq ft`,
          `${safeDeckHeight} ft elevation`,
          `${beamRows} drop ${beamRows === 1 ? "beam" : "beams"}`,
          `${totalPosts} piers @ 36" frost depth`,
        ]}
        items={items}
        projectType="Cedar Decking"
        alerts={alerts}
        notes={[
          "Lumber and 5/4×6 cedar decking quantities include a 10% cutting and trim waste allowance.",
          "Concrete pier footings extend 36\" below grade for Eastern Oregon frost protection; 6×6 posts mount above grade on metal post base brackets rather than direct soil burial. Check Union, Wallowa, or your local county building department for span tables and snow-load requirements.",
          "Guardrails, balusters, and 2×12 stair stringers are project-specific — mention your stair count and railing sides when requesting a quote.",
          `All Western Red Cedar decking, 4×10 beams, and cedar deck lumber are priced mill-direct from our Elgin yard at 810 Inkwood St. Call ${TRACKED_PHONE_NUMBER} for current stock lengths.`,
        ]}
      />
    </div>
  );
}

function FenceEstimator() {
  const [lengthInput, setLengthInput] = useState("100");
  const [gatesInput, setGatesInput] = useState("1");
  const [style, setStyle] = useState<"privacy" | "ranch">("privacy");
  const [height, setHeight] = useState<number>(6);
  const [picketGap, setPicketGap] = useState<"tight" | "quarter">("tight");

  const safeLength = parseClamped(lengthInput, 8, 2000, 100);
  const maxGates = Math.min(10, Math.max(1, Math.floor(safeLength / 10)));
  const safeGates = Math.min(
    maxGates,
    Math.round(parseClamped(gatesInput, 0, maxGates, 0))
  );

  function handleStyleChange(nextStyle: "privacy" | "ranch") {
    setStyle(nextStyle);
    if (nextStyle === "ranch" && height > 5) {
      setHeight(4);
    } else if (nextStyle === "privacy" && height < 6) {
      setHeight(6);
    }
  }

  let items: MaterialItem[];
  let specs: string[];
  let fenceNotes: string[];

  if (style === "privacy") {
    const sections = Math.ceil(safeLength / 8);
    const posts = sections + 1 + safeGates;
    // 8 ft privacy fence needs 12 ft posts for 1/3 burial (32-36" Eastern Oregon frost depth)
    const postLengthFt = height >= 8 ? 12 : height + 2;
    const railsPerSection = height >= 6 ? 3 : 2;
    const baseRails = sections * railsPerSection;
    const rails = Math.ceil(baseRails * 1.1);
    const effectivePicketIn = picketGap === "quarter" ? 5.75 : 5.5;
    const pickets = Math.ceil(safeLength * (12 / effectivePicketIn) * 1.1);
    const railBrackets = baseRails * 2;
    const postCaps = posts;
    const picketScrews = pickets * railsPerSection * 2;
    const screwBoxes = Math.ceil(picketScrews / 500);
    const concreteBagsPerPost = height >= 8 ? 3 : 2;
    const concreteBags = posts * concreteBagsPerPost;

    items = [
      {
        name: `4×4 Cedar Fence Posts (${postLengthFt} ft)`,
        quantity: posts,
        unit: "posts",
        category: "Lumber & Fencing",
        detail:
          height >= 8
            ? `12 ft posts for 32–36" frost/wind-load burial (${sections + 1} line/corner posts${safeGates > 0 ? ` + ${safeGates} gate ${safeGates === 1 ? "post" : "posts"}` : ""})`
            : safeGates > 0
              ? `8 ft spacing (${sections + 1} line/corner posts + ${safeGates} extra gate hinge/latch ${safeGates === 1 ? "post" : "posts"})`
              : `Spaced 8 ft O.C. for ${sections} sections`,
      },
      {
        name: "2×4 Cedar Horizontal Rails (8 ft)",
        quantity: rails,
        unit: "rails",
        category: "Lumber & Fencing",
        detail: `${railsPerSection} horizontal rails per 8 ft section + 10% cut/grade waste`,
      },
      {
        name: `1×6 or 5/4×6 Cedar Pickets (${height} ft)`,
        quantity: pickets,
        unit: "pickets",
        category: "Lumber & Fencing",
        detail: `Based on 5.5" actual picket width${picketGap === "quarter" ? ' + 1/4" gap' : " (tight privacy)"} + 10% waste`,
      },
      {
        name: "Rail-to-Post Fence Brackets",
        quantity: railBrackets,
        unit: "brackets",
        category: "Hardware & Fasteners",
        detail: "2 brackets per rail span (1 at each post)",
      },
      {
        name: "Cedar or Metal Post Caps (4×4)",
        quantity: postCaps,
        unit: "caps",
        category: "Hardware & Fasteners",
      },
      {
        name: "Stainless Steel Fence Screws (#8 × 1-5/8\")",
        quantity: picketScrews,
        unit: `screws (~${screwBoxes} × 500-ct ${screwBoxes === 1 ? "box" : "boxes"})`,
        category: "Hardware & Fasteners",
        detail: `Exact 2 screws per rail × ${railsPerSection} rails per picket`,
      },
      ...(safeGates > 0
        ? [
            {
              name: "Heavy-Duty Gate Hinge & Latch Hardware Kit",
              quantity: safeGates,
              unit: safeGates === 1 ? "kit" : "kits",
              category: "Hardware & Fasteners",
            },
          ]
        : []),
      {
        name: "Concrete Mix (80 lb bags)",
        quantity: concreteBags,
        unit: "bags",
        category: "Concrete & Footings",
        detail: `${concreteBagsPerPost} × 80 lb bags per post hole${height >= 8 ? ' (32–36" frost depth)' : ""}`,
      },
    ];

    specs = [
      `${safeLength} linear ft`,
      `${height} ft Privacy`,
      `${postLengthFt} ft posts`,
      `${railsPerSection} rails/section`,
      safeGates > 0 ? `${safeGates} ${safeGates === 1 ? "gate" : "gates"}` : "No gates",
    ];

    fenceNotes = [
      "Picket and horizontal rail counts include a 10% waste allowance for cuts, end-trimming, and grade sorting (5.5\" actual width on 1×6 / 5/4×6 pickets).",
      height >= 8
        ? "8 ft privacy fences specify 12 ft posts so 32–36\" (one-third of total post depth) sits below Eastern Oregon frost lines to resist canyon winds."
        : "6 ft and 8 ft privacy fences use 3 horizontal 2×4 cedar rails per section to prevent picket cupping and wind sag — matching our Elgin fence building guide.",
      "Always call 811 before digging post holes and verify property-line setbacks before setting corner posts.",
      `We stock rough-sawn and surfaced Incense Cedar & Western Red Cedar pickets, posts, and rails direct at our Elgin yard (${TRACKED_PHONE_NUMBER}).`,
    ];
  } else {
    // Ranch / Rail fence: 10 ft spacing, 6x6 cedar posts, 2x6 rails (2 for 3', 3 for 4', 4 for 5')
    const sections = Math.ceil(safeLength / 10);
    const posts = sections + 1 + safeGates;
    const postLengthFt = height === 3 ? 6 : 8;
    const railsPerSection = height === 3 ? 2 : height === 4 ? 3 : 4;
    const baseRails = sections * railsPerSection;
    const rails = Math.ceil(baseRails * 1.1);
    const railJoints = baseRails * 2;
    const railBrackets = railJoints;
    const timberConnectorScrews = railJoints * 6; // 6 structural timber/connector screws per rail-to-post joint
    const concreteBags = posts * 2;

    items = [
      {
        name: `6×6 Heavy Cedar Posts (${postLengthFt} ft)`,
        quantity: posts,
        unit: "posts",
        category: "Lumber & Fencing",
        detail:
          safeGates > 0
            ? `10 ft spacing (${sections + 1} posts + ${safeGates} extra gate ${safeGates === 1 ? "post" : "posts"})`
            : `Spaced 10 ft O.C. across ${sections} sections`,
      },
      {
        name: "2×6 Cedar Ranch Rails (10 ft)",
        quantity: rails,
        unit: "rails",
        category: "Lumber & Fencing",
        detail: `${railsPerSection} horizontal rails per 10 ft section + 10% waste`,
      },
      {
        name: "Heavy Rail-to-Post Brackets / Ties",
        quantity: railBrackets,
        unit: "brackets",
        category: "Hardware & Fasteners",
        detail: `2 brackets per rail span across ${railJoints} rail-to-post joints`,
      },
      {
        name: "Exterior Structural Timber / Connector Screws (#10 × 2-1/2\" or 3\")",
        quantity: timberConnectorScrews,
        unit: "screws",
        category: "Hardware & Fasteners",
        detail: `6 structural screws per rail-to-post joint (${railJoints} joints total)`,
      },
      ...(safeGates > 0
        ? [
            {
              name: "Heavy-Duty Ranch Gate Hinge & Latch Kit",
              quantity: safeGates,
              unit: safeGates === 1 ? "kit" : "kits",
              category: "Hardware & Fasteners",
            },
          ]
        : []),
      {
        name: "Concrete Mix (80 lb bags)",
        quantity: concreteBags,
        unit: "bags",
        category: "Concrete & Footings",
        detail: "2 × 80 lb bags per 6×6 post hole",
      },
    ];

    specs = [
      `${safeLength} linear ft`,
      `${height} ft Ranch (${railsPerSection} rails)`,
      `10 ft spacing`,
      safeGates > 0 ? `${safeGates} ${safeGates === 1 ? "gate" : "gates"}` : "No gates",
    ];

    fenceNotes = [
      "Ranch fence estimate uses heavy 6×6 cedar posts on 10 ft centers with 2×6 cedar rails (+ 10% rail waste) and structural connector screws sized to each rail-to-post joint.",
      "For pastures or livestock enclosures, ask about upgrading to 3×6 or 3×8 rough-sawn cedar ranch rails stocked at our Elgin yard.",
      "Always call 811 before digging and verify property-line setbacks with local county rules.",
      `Need contractor bundles or ranch-scale delivery across Eastern Oregon or Tri-Cities? Call ${TRACKED_PHONE_NUMBER}.`,
    ];
  }

  function handleCalculateScroll() {
    setLengthInput(String(safeLength));
    setGatesInput(String(safeGates));
    const el = document.getElementById("fence-results");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden print:shadow-none print:border-none">
      <div className="p-5 sm:p-8 bg-forest-50/60 border-b border-gray-200 no-print print:hidden">
        <div className="mb-6">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
            Cedar Fence Estimator
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Complete material takeoff covering cedar posts, rails, pickets,
            brackets, stainless fasteners, gate posts, and concrete.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div>
            <label
              htmlFor="fence-length"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Total Length (ft)
            </label>
            <input
              id="fence-length"
              type="number"
              min={8}
              max={2000}
              step={1}
              value={lengthInput}
              onChange={(e) => setLengthInput(e.target.value)}
              onBlur={() => setLengthInput(String(safeLength))}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
            <p className="text-xs text-gray-500 mt-1">8&ndash;2,000 ft</p>
          </div>

          <div>
            <label
              htmlFor="fence-style"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Fence Style
            </label>
            <select
              id="fence-style"
              value={style}
              onChange={(e) =>
                handleStyleChange(e.target.value as "privacy" | "ranch")
              }
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            >
              <option value="privacy">Privacy Fence (pickets)</option>
              <option value="ranch">Ranch / Split Rail</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="fence-height"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Fence Height
            </label>
            <select
              id="fence-height"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            >
              {style === "privacy" ? (
                <>
                  <option value={4}>4 feet (2 rails)</option>
                  <option value={6}>6 feet (3 rails)</option>
                  <option value={8}>8 feet (3 rails, 12&prime; posts)</option>
                </>
              ) : (
                <>
                  <option value={3}>3 feet (2 rails)</option>
                  <option value={4}>4 feet (3 rails)</option>
                  <option value={5}>5 feet (4 rails)</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="fence-gates"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Number of Gates
            </label>
            <input
              id="fence-gates"
              type="number"
              min={0}
              max={maxGates}
              step={1}
              value={gatesInput}
              onChange={(e) => setGatesInput(e.target.value)}
              onBlur={() => setGatesInput(String(safeGates))}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
            <p className="text-xs text-gray-500 mt-1">
              0&ndash;{maxGates} max for {safeLength} ft run
            </p>
          </div>
        </div>

        {style === "privacy" && (
          <div className="mt-4 flex flex-wrap items-center gap-3 pt-4 border-t border-forest-200/70">
            <span className="text-sm font-bold text-charcoal">Picket Spacing:</span>
            <div className="inline-flex rounded-lg border border-gray-300 bg-white p-1">
              <button
                type="button"
                onClick={() => setPicketGap("tight")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  picketGap === "tight"
                    ? "bg-forest-700 text-white"
                    : "text-gray-700 hover:bg-forest-50"
                }`}
              >
                Tight Privacy (0&Prime; gap)
              </button>
              <button
                type="button"
                onClick={() => setPicketGap("quarter")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  picketGap === "quarter"
                    ? "bg-forest-700 text-white"
                    : "text-gray-700 hover:bg-forest-50"
                }`}
              >
                1/4&Prime; Airflow Gap
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-forest-900 font-medium">
            Layout:{" "}
            <strong>
              {safeLength} ft &bull; {height} ft{" "}
              {style === "privacy" ? "Privacy" : "Ranch"} Fence
            </strong>
          </p>
          <button
            type="button"
            onClick={handleCalculateScroll}
            className="bg-forest-700 hover:bg-forest-800 text-white font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase px-7 py-3 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            Jump to Material List
          </button>
        </div>
      </div>

      {/* Nano Banana 3 Fence Construction Diagram */}
      <div className="p-5 sm:p-6 bg-offwhite border-b border-gray-200 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
          <p className="text-xs font-bold uppercase tracking-wider text-forest-800">
            Privacy vs. Ranch Fence Anatomy
          </p>
          <p className="text-xs text-gray-600">
            Privacy: 8&prime; spans, 3 rails &amp; brackets &bull; Ranch: 10&prime; spans &amp; 6&times;6 cedar posts
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4">
          <Image
            src="/images/diagrams/fence-anatomy.webp"
            alt="Side-by-side cedar fence construction diagram comparing 6 foot and 8 foot privacy fences with 3 horizontal rails and brackets against 3 to 5 foot ranch rail fences with 6x6 cedar posts"
            width={1600}
            height={900}
            sizes="(max-width: 1024px) 100vw, 960px"
            className="w-full h-auto rounded"
          />
        </div>
      </div>

      <EstimateResults
        resultsId="fence-results"
        title={`Materials for ${safeLength} ft of ${height} ft ${style === "privacy" ? "Cedar Privacy" : "Cedar Ranch"} Fence`}
        specs={specs}
        items={items}
        projectType="Cedar Fencing"
        alerts={[
          {
            tone: "forest",
            title: "Pro Tip: Use Rail-to-Post Brackets",
            body: "Metal rail brackets hold cedar rails tight against the posts and prevent twisting or wind sag over decades — significantly stronger than toe-nailing.",
          },
        ]}
        notes={fenceNotes}
      />
    </div>
  );
}

type SidingProfileId =
  | "bevel-8"
  | "bevel-10"
  | "shiplap-8"
  | "wp11-8"
  | "board-batten";

interface SidingProfileConfig {
  id: SidingProfileId;
  label: string;
  lumberName: string;
  coverageFt: number;
  coverageLabel: string;
}

const SIDING_PROFILES: SidingProfileConfig[] = [
  {
    id: "bevel-8",
    label: 'Bevel / Lap Siding (1×8 — 6.0" exposure, 1-1/4" lap)',
    lumberName: '1×8 Cedar Bevel / Lap Siding (6.0" exposure)',
    coverageFt: 6.0 / 12,
    coverageLabel: '6.0" exposed face (1-1/4" overlap)',
  },
  {
    id: "bevel-10",
    label: 'Bevel / Lap Siding (1×10 — 8.0" exposure, 1-1/4" lap)',
    lumberName: '1×10 Cedar Bevel / Lap Siding (8.0" exposure)',
    coverageFt: 8.0 / 12,
    coverageLabel: '8.0" exposed face (1-1/4" overlap)',
  },
  {
    id: "shiplap-8",
    label: 'Shiplap Siding (1×8 — 7" coverage)',
    lumberName: '1×8 Cedar Shiplap Siding (7" net coverage)',
    coverageFt: 7 / 12,
    coverageLabel: '7" net coverage',
  },
  {
    id: "wp11-8",
    label: 'WP11 Channel Rustic (1×8 — 6.75" coverage)',
    lumberName: '1×8 Cedar WP11 Channel Rustic Siding (6.75" coverage)',
    coverageFt: 6.75 / 12,
    coverageLabel: '6.75" net coverage',
  },
  {
    id: "board-batten",
    label: "Board & Batten (1×12 boards + 1×3 battens)",
    lumberName: "1×12 Cedar Vertical Boards (Board & Batten)",
    coverageFt: 1.0,
    coverageLabel: '12" module (11.5" board + 1/2" gap)',
  },
];

function SidingEstimator() {
  const [wallLengthInput, setWallLengthInput] = useState("120");
  const [wallHeightInput, setWallHeightInput] = useState("9");
  const [gableAreaInput, setGableAreaInput] = useState("0");
  const [deductionInput, setDeductionInput] = useState("60");
  const [cornersInput, setCornersInput] = useState("4");
  const [profileId, setProfileId] = useState<SidingProfileId>("bevel-8");
  const [wastePct, setWastePct] = useState<10 | 15>(10);

  const safeWallLength = parseClamped(wallLengthInput, 8, 1000, 120);
  const safeWallHeight = parseClamped(wallHeightInput, 4, 40, 9);
  const safeGableArea = parseClamped(gableAreaInput, 0, 5000, 0);
  const safeDeductions = parseClamped(deductionInput, 0, 5000, 60);
  const safeCorners = Math.round(parseClamped(cornersInput, 0, 24, 4));

  const profile =
    SIDING_PROFILES.find((p) => p.id === profileId) ?? SIDING_PROFILES[0];

  const grossArea = Math.round(safeWallLength * safeWallHeight + safeGableArea);
  const netArea = Math.max(0, grossArea - Math.round(safeDeductions));
  const netRatio = grossArea > 0 ? netArea / grossArea : 0;
  const wasteMultiplier = 1 + wastePct / 100;

  const sidingLF =
    netArea > 0 ? Math.ceil((netArea / profile.coverageFt) * wasteMultiplier) : 0;

  // Rain-screen furring / horizontal nailer strips scaled by net wall ratio (deducting openings)
  const isBoardBatten = profile.id === "board-batten";
  const rawFurringLF = isBoardBatten
    ? // Horizontal 1x3 strapping / nailer courses @ 16" O.C. across wall height + gables
      (Math.ceil(safeWallHeight / (16 / 12)) + 1) * safeWallLength +
      safeGableArea / (16 / 12)
    : // Vertical 1x3 rain-screen furring strips @ 16" O.C. across wall perimeter + gables
      (Math.ceil(safeWallLength / (16 / 12)) + 1) * safeWallHeight +
      safeGableArea / (16 / 12);

  const furringLF =
    netArea > 0 ? Math.ceil(rawFurringLF * netRatio * 1.1) : 0;

  // Corner Trim Boards (2 boards per outside/inside corner; 0 when net area is 0)
  const cornerTrimLF =
    netArea > 0 && safeCorners > 0
      ? Math.ceil(safeCorners * 2 * safeWallHeight * 1.1)
      : 0;

  // Stainless Steel Ring-Shank Siding Nails (~2 lbs per 100 sq ft; 3 lbs for Board & Batten)
  const nailLbs =
    netArea > 0
      ? Math.max(
          1,
          Math.ceil((netArea / 100) * (isBoardBatten ? 3 : 2))
        )
      : 0;

  const items: MaterialItem[] = [
    {
      name: profile.lumberName,
      quantity: sidingLF,
      unit: "linear ft",
      category: "Cedar Siding",
      detail: `${netArea.toLocaleString("en-US")} net sq ft at ${profile.coverageLabel} + ${wastePct}% waste`,
    },
    ...(isBoardBatten
      ? [
          {
            name: "1×3 Cedar Batten Strips",
            quantity: sidingLF,
            unit: "linear ft",
            category: "Cedar Siding",
            detail: `Matches 1×12 board seam spacing + ${wastePct}% waste`,
          },
        ]
      : []),
    {
      name: isBoardBatten
        ? '1×3 Horizontal Strapping / Nailer Strips (16" O.C.)'
        : '1×3 Vertical Rain-Screen Furring Strips (16" O.C.)',
      quantity: furringLF,
      unit: "linear ft",
      category: "Rain Screen & Trim",
      detail: isBoardBatten
        ? "Horizontal nailer strips over drainage mat for vertical board & batten (adjusted for window/door deductions + 10% waste)"
        : "Creates essential 3/4\" rear ventilation air gap behind horizontal cedar siding (adjusted for window/door deductions + 10% waste)",
    },
    ...(safeCorners > 0 && netArea > 0
      ? [
          {
            name: "1×4 or 5/4×4 Cedar Corner Trim Boards",
            quantity: cornerTrimLF,
            unit: "linear ft",
            category: "Rain Screen & Trim",
            detail: `${safeCorners} building corners × 2 boards per corner (+ 10% waste)`,
          },
        ]
      : []),
    {
      name: "Stainless Steel Ring-Shank Siding Nails",
      quantity: nailLbs,
      unit: nailLbs === 1 ? "lb" : "lbs",
      category: "Hardware & Fasteners",
      detail: "304 or 316 stainless prevents black tannin streaks on cedar",
    },
  ];

  const alerts: AlertNotice[] = [];
  if (netArea === 0) {
    alerts.push({
      tone: "amber",
      title: "Window & Door Deductions Exceed Wall Area",
      body: `Your gross wall area is ${grossArea.toLocaleString("en-US")} sq ft, while deductions are ${Math.round(safeDeductions).toLocaleString("en-US")} sq ft. Reduce the deduction value to calculate siding quantities.`,
    });
  } else {
    alerts.push({
      tone: "forest",
      title: "Why Rain-Screen Furring Matters for Cedar Siding",
      body: "A 3/4\" air gap behind Western Red Cedar lets both sides of the board dry evenly after Eastern Oregon snow and rain — dramatically extending stain life and preventing cupping.",
    });
  }

  function handleCalculateScroll() {
    setWallLengthInput(String(safeWallLength));
    setWallHeightInput(String(safeWallHeight));
    setGableAreaInput(String(safeGableArea));
    setDeductionInput(String(safeDeductions));
    setCornersInput(String(safeCorners));
    const el = document.getElementById("siding-results");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden print:shadow-none print:border-none">
      <div className="p-5 sm:p-8 bg-forest-50/60 border-b border-gray-200 no-print print:hidden">
        <div className="mb-6">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
            Cedar Siding Estimator
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Calculate net exterior wall area, exact linear footage by siding
            profile exposure, rain-screen furring, corner trim, and stainless
            ring-shank nails.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          <div>
            <label
              htmlFor="siding-wall-length"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Total Wall Length (ft)
            </label>
            <input
              id="siding-wall-length"
              type="number"
              min={8}
              max={1000}
              step={1}
              value={wallLengthInput}
              onChange={(e) => setWallLengthInput(e.target.value)}
              onBlur={() => setWallLengthInput(String(safeWallLength))}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
            <p className="text-xs text-gray-500 mt-1">Combined perimeter of walls to side</p>
          </div>

          <div>
            <label
              htmlFor="siding-wall-height"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Average Wall Height (ft)
            </label>
            <input
              id="siding-wall-height"
              type="number"
              min={4}
              max={40}
              step={0.5}
              value={wallHeightInput}
              onChange={(e) => setWallHeightInput(e.target.value)}
              onBlur={() => setWallHeightInput(String(safeWallHeight))}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
            <p className="text-xs text-gray-500 mt-1">4&ndash;40 ft</p>
          </div>

          <div>
            <label
              htmlFor="siding-gable-area"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Gable Peak Area <span className="font-normal text-gray-500">(optional sq ft)</span>
            </label>
            <input
              id="siding-gable-area"
              type="number"
              min={0}
              max={5000}
              step={10}
              value={gableAreaInput}
              onChange={(e) => setGableAreaInput(e.target.value)}
              onBlur={() => setGableAreaInput(String(safeGableArea))}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
            <p className="text-xs text-gray-500 mt-1">Triangle formula: (Width &times; Peak Height) &divide; 2</p>
          </div>

          <div>
            <label
              htmlFor="siding-deductions"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Window / Door Deduction (sq ft)
            </label>
            <input
              id="siding-deductions"
              type="number"
              min={0}
              max={5000}
              step={5}
              value={deductionInput}
              onChange={(e) => setDeductionInput(e.target.value)}
              onBlur={() => setDeductionInput(String(safeDeductions))}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
            <p className="text-xs text-gray-500 mt-1">Typical window ~15 sq ft; entry door ~20 sq ft</p>
          </div>

          <div>
            <label
              htmlFor="siding-corners"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Building Corners
            </label>
            <input
              id="siding-corners"
              type="number"
              min={0}
              max={24}
              step={1}
              value={cornersInput}
              onChange={(e) => setCornersInput(e.target.value)}
              onBlur={() => setCornersInput(String(safeCorners))}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
            <p className="text-xs text-gray-500 mt-1">Standard rectangle = 4 corners</p>
          </div>

          <div>
            <label
              htmlFor="siding-waste"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Waste Allowance
            </label>
            <select
              id="siding-waste"
              value={wastePct}
              onChange={(e) => setWastePct(Number(e.target.value) as 10 | 15)}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            >
              <option value={10}>10% &mdash; Standard straight walls</option>
              <option value={15}>15% &mdash; Steep gables &amp; complex cuts</option>
            </select>
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="siding-profile"
            className="block text-sm font-bold text-charcoal mb-1.5"
          >
            Cedar Siding Profile
          </label>
          <select
            id="siding-profile"
            value={profileId}
            onChange={(e) => setProfileId(e.target.value as SidingProfileId)}
            className="w-full border border-gray-300 rounded-lg px-3.5 py-3 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 font-medium"
          >
            {SIDING_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-forest-200/70">
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-forest-900">
            <span>
              Gross Area:{" "}
              <strong className="tabular-nums">{grossArea.toLocaleString("en-US")} sq ft</strong>
            </span>
            <span>
              Deductions:{" "}
              <strong className="tabular-nums">&minus;{Math.round(safeDeductions).toLocaleString("en-US")} sq ft</strong>
            </span>
            <span>
              Net Wall Area:{" "}
              <strong className="tabular-nums text-forest-800">{netArea.toLocaleString("en-US")} sq ft</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={handleCalculateScroll}
            className="bg-forest-700 hover:bg-forest-800 text-white font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase px-7 py-3 rounded-lg shadow-sm transition-colors cursor-pointer shrink-0"
          >
            Jump to Material List
          </button>
        </div>
      </div>

      {/* Nano Banana 3 Siding Profiles Cross-Section Chart */}
      <div className="p-5 sm:p-6 bg-offwhite border-b border-gray-200 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
          <p className="text-xs font-bold uppercase tracking-wider text-forest-800">
            Cedar Siding Profiles &amp; Cross-Section Guide
          </p>
          <p className="text-xs text-gray-600">
            Compare Bevel, Shiplap, WP11 Channel Rustic, WP4, and Board &amp; Batten profiles
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4">
          <Image
            src="/images/diagrams/siding-profiles-guide.webp"
            alt="Six-profile cedar siding and decking cross-section guide comparing bevel lap siding, shiplap, WP11 channel rustic, board and batten, WP4 tongue and groove, and 5/4×6 eased-edge cedar decking"
            width={1600}
            height={900}
            sizes="(max-width: 1024px) 100vw, 960px"
            className="w-full h-auto rounded"
          />
        </div>
      </div>

      <EstimateResults
        resultsId="siding-results"
        title={`Materials for ${netArea.toLocaleString("en-US")} Net Sq Ft of Cedar Siding`}
        specs={[
          profile.label,
          `${grossArea.toLocaleString("en-US")} gross sq ft`,
          `${wastePct}% waste included`,
        ]}
        items={items}
        projectType="Cedar Siding"
        alerts={alerts}
        disabled={netArea <= 0}
        disabledReason="Wall area must exceed window/door deductions"
        notes={[
          `Linear footage accounts for actual exposed face coverage (${profile.coverageLabel}) plus your ${wastePct}% waste factor.`,
          "Always back-prime cedar siding and seal fresh end cuts before nailing; use stainless steel ring-shank nails to prevent dark streaks.",
          "House wrap, window flashing tape, and window/door casing trim vary by openings — include window counts in your quote request if you want a full exterior trim package.",
          `Indian Creek Exchange stocks Clear VG, Select Tight Knot, and rustic Pecky grades in Elgin, OR. Call ${TRACKED_PHONE_NUMBER} for profile samples or custom mill runs.`,
        ]}
      />
    </div>
  );
}

interface BoardPreset {
  label: string;
  thickness: string;
  width: string;
  length: string;
  quantity: string;
}

const BOARD_PRESETS: BoardPreset[] = [
  { label: "5/4×6 × 12' Decking", thickness: "1.25", width: "6", length: "12", quantity: "40" },
  { label: "2×6 × 12' Cedar Lumber", thickness: "2", width: "6", length: "12", quantity: "25" },
  { label: "4×10 × 16' Beam", thickness: "4", width: "10", length: "16", quantity: "4" },
  { label: "6×6 × 10' Post", thickness: "6", width: "6", length: "10", quantity: "8" },
];

function BoardFootCalculator() {
  const router = useRouter();
  const [thicknessInput, setThicknessInput] = useState("2");
  const [widthInput, setWidthInput] = useState("6");
  const [lengthInput, setLengthInput] = useState("12");
  const [quantityInput, setQuantityInput] = useState("20");
  const [priceInput, setPriceInput] = useState("");

  const safeThickness = parseClamped(thicknessInput, 0.25, 24, 0);
  const safeWidth = parseClamped(widthInput, 1, 36, 0);
  const safeLength = parseClamped(lengthInput, 1, 40, 0);
  const safeQuantity = Math.round(parseClamped(quantityInput, 1, 10000, 1));
  const safePrice =
    priceInput.trim() === "" ? 0 : parseClamped(priceInput, 0, 500, 0);

  // Formula: (Thickness(in) * Width(in) * Length(ft) * 12) / 144
  const boardFeetPerPiece = (safeThickness * safeWidth * (safeLength * 12)) / 144;
  const totalBoardFeet = boardFeetPerPiece * safeQuantity;
  const totalLinearFeet = safeLength * safeQuantity;
  const totalCost = totalBoardFeet * safePrice;

  function applyPreset(preset: BoardPreset) {
    setThicknessInput(preset.thickness);
    setWidthInput(preset.width);
    setLengthInput(preset.length);
    setQuantityInput(preset.quantity);
  }

  function handleSendToQuote() {
    const title = "Board-Foot Lumber Estimate";
    const lines = [
      title,
      `Nominal Dimensions: ${safeThickness}" × ${safeWidth}" × ${safeLength} ft`,
      `Quantity: ${safeQuantity.toLocaleString("en-US")} pieces`,
      `Board Feet per Piece: ${boardFeetPerPiece.toFixed(2)} BF`,
      `Total Board Feet: ${totalBoardFeet.toFixed(2)} BF`,
      `Total Linear Feet: ${totalLinearFeet.toLocaleString("en-US")} LF`,
    ];
    if (safePrice > 0) {
      lines.push(
        `Reference Budget Price: $${safePrice.toFixed(2)}/BF (~$${totalCost.toFixed(2)})`
      );
    }
    lines.push(
      "",
      "Please quote current mill-direct pricing and availability for this lumber."
    );

    saveEstimatorDraft({
      projectType: "Beams & Structural",
      title,
      summary: lines.join("\n"),
    });
    router.push(
      `/quote?project=${encodeURIComponent("Beams & Structural")}&from=estimator`
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden print:shadow-none print:border-none">
      <div className="p-5 sm:p-8 bg-forest-50/60 border-b border-gray-200 no-print print:hidden">
        <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide mb-1">
          Board Foot Calculator
        </h2>
        <p className="text-gray-600 text-sm mb-5">
          Calculate rough or nominal lumber volume using{" "}
          <span className="font-mono bg-white border border-gray-200 px-1.5 py-0.5 rounded text-xs text-charcoal">
            (Thickness&Prime; &times; Width&Prime; &times; Length&prime;) &divide; 12
          </span>
          . Enter length directly in <strong>feet</strong>.
        </p>

        {/* Quick presets */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500 mr-1">
            Common Sizes:
          </span>
          {BOARD_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-gray-300 text-forest-800 hover:border-forest-600 hover:bg-forest-50 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 mb-5">
          <div>
            <label
              htmlFor="bf-thickness"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Thickness (inches)
            </label>
            <input
              id="bf-thickness"
              type="number"
              min={0.25}
              max={24}
              step={0.125}
              value={thicknessInput}
              onChange={(e) => setThicknessInput(e.target.value)}
              onBlur={() =>
                setThicknessInput(
                  thicknessInput.trim() === ""
                    ? ""
                    : String(parseClamped(thicknessInput, 0.25, 24, 2))
                )
              }
              placeholder="e.g. 2"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
          </div>

          <div>
            <label
              htmlFor="bf-width"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Width (inches)
            </label>
            <input
              id="bf-width"
              type="number"
              min={1}
              max={36}
              step={0.125}
              value={widthInput}
              onChange={(e) => setWidthInput(e.target.value)}
              onBlur={() =>
                setWidthInput(
                  widthInput.trim() === ""
                    ? ""
                    : String(parseClamped(widthInput, 1, 36, 6))
                )
              }
              placeholder="e.g. 6"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
          </div>

          <div>
            <label
              htmlFor="bf-length"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Length (feet)
            </label>
            <input
              id="bf-length"
              type="number"
              min={1}
              max={40}
              step={0.5}
              value={lengthInput}
              onChange={(e) => setLengthInput(e.target.value)}
              onBlur={() =>
                setLengthInput(
                  lengthInput.trim() === ""
                    ? ""
                    : String(parseClamped(lengthInput, 1, 40, 12))
                )
              }
              placeholder="e.g. 12"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 sm:gap-5 pt-5 border-t border-forest-200/70">
          <div>
            <label
              htmlFor="bf-quantity"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Quantity (pieces)
            </label>
            <input
              id="bf-quantity"
              type="number"
              min={1}
              max={10000}
              step={1}
              value={quantityInput}
              onChange={(e) => setQuantityInput(e.target.value)}
              onBlur={() => setQuantityInput(String(safeQuantity))}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
            />
          </div>

          <div>
            <label
              htmlFor="bf-price"
              className="block text-sm font-bold text-charcoal mb-1.5"
            >
              Price / Bd. Ft.{" "}
              <span className="text-gray-500 font-normal">(optional)</span>
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 font-semibold"
                aria-hidden="true"
              >
                $
              </span>
              <input
                id="bf-price"
                type="number"
                min={0}
                max={500}
                step={0.01}
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                onBlur={() =>
                  setPriceInput(
                    priceInput.trim() === ""
                      ? ""
                      : String(parseClamped(priceInput, 0, 500, 0))
                  )
                }
                placeholder="0.00"
                className="w-full border border-gray-300 rounded-lg pl-8 pr-4 py-2.5 text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="p-5 sm:p-8 bg-white">
        {/* Print-only yard header */}
        <div className="hidden print:block border-b-2 border-forest-800 pb-4 mb-6">
          <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-forest-900 uppercase tracking-wide">
            Indian Creek Exchange &mdash; Board-Foot Calculation
          </p>
          <p className="text-sm text-gray-700 mt-1">
            810 Inkwood St, Elgin, OR 97827 &bull; {TRACKED_PHONE_NUMBER}
          </p>
        </div>

        <div className="bg-forest-50 rounded-xl p-5 sm:p-6 border border-forest-200 grid sm:grid-cols-3 gap-5 items-center">
          <div>
            <p className="text-xs text-forest-800 uppercase tracking-widest font-bold mb-1">
              Total Board Feet
            </p>
            <div className="text-3xl sm:text-4xl font-[family-name:var(--font-heading)] font-bold text-forest-900 tabular-nums">
              {totalBoardFeet > 0 ? totalBoardFeet.toFixed(2) : "0.00"}{" "}
              <span className="text-base text-forest-700 font-normal">bd ft</span>
            </div>
            {totalBoardFeet > 0 && (
              <p className="text-xs text-forest-700 mt-1 tabular-nums">
                {boardFeetPerPiece.toFixed(2)} bd ft per piece &times;{" "}
                {safeQuantity.toLocaleString("en-US")}{" "}
                {safeQuantity === 1 ? "pc" : "pcs"}
              </p>
            )}
          </div>

          <div className="sm:border-l sm:border-forest-200 sm:pl-5">
            <p className="text-xs text-forest-800 uppercase tracking-widest font-bold mb-1">
              Total Linear Feet
            </p>
            <div className="text-2xl sm:text-3xl font-[family-name:var(--font-heading)] font-bold text-charcoal tabular-nums">
              {totalLinearFeet > 0
                ? totalLinearFeet.toLocaleString("en-US")
                : "0"}{" "}
              <span className="text-base text-gray-600 font-normal">LF</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {safeThickness || 0}&Prime; &times; {safeWidth || 0}&Prime; &times;{" "}
              {safeLength || 0}&prime; nominal
            </p>
          </div>

          <div className="sm:border-l sm:border-forest-200 sm:pl-5">
            <p className="text-xs text-forest-800 uppercase tracking-widest font-bold mb-1">
              {safePrice > 0 ? "Estimated Cost" : "Mill-Direct Pricing"}
            </p>
            {safePrice > 0 ? (
              <div className="text-3xl sm:text-4xl font-[family-name:var(--font-heading)] font-bold text-amber-700 tabular-nums">
                ${totalCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            ) : (
              <p className="text-sm text-forest-800 leading-snug">
                Enter a $/BF price above or send this tally straight to our Elgin
                yard for live mill pricing.
              </p>
            )}
          </div>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 no-print print:hidden">
          <button
            type="button"
            onClick={handleSendToQuote}
            disabled={totalBoardFeet <= 0}
            className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-forest-900 font-bold px-7 py-4 rounded-lg text-sm uppercase tracking-wider transition-colors shadow-sm cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Get a Quote for This Lumber</span>
            <ArrowRightIcon />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 border-2 border-forest-700 text-forest-800 hover:bg-forest-50 font-bold px-5 py-3.5 rounded-lg text-sm uppercase tracking-wider transition-colors cursor-pointer"
          >
            <PrinterIcon />
            <span>Print Calculation</span>
          </button>
          <span className="sm:ml-auto text-center text-sm font-medium text-gray-600 py-2">
            Call{" "}
            <a
              href="tel:+15418051190"
              className="font-bold text-forest-800 hover:text-amber-700 transition-colors"
            >
              {TRACKED_PHONE_NUMBER}
            </a>
          </span>
        </div>
      </div>
    </div>
  );
}

const TABS: { id: TabId; label: string; shortDesc: string }[] = [
  { id: "deck", label: "Deck Estimator", shortDesc: "Decking, joists, beams & footings" },
  { id: "fence", label: "Fence Estimator", shortDesc: "Privacy & ranch posts, rails & pickets" },
  { id: "siding", label: "Siding Estimator", shortDesc: "Bevel, shiplap, WP11 & board-and-batten" },
  { id: "board", label: "Bd. Ft. Calculator", shortDesc: "Timber & dimensional volume math" },
];

export default function EstimatorsPage() {
  const urlTabKey = useSyncExternalStore(
    subscribeUrlChange,
    getClientTabSnapshot,
    getServerTabSnapshot
  );
  const [manualTab, setManualTab] = useState<{ tab: TabId; urlKey: string } | null>(null);

  const activeTab: TabId =
    manualTab && manualTab.urlKey === urlTabKey
      ? manualTab.tab
      : parseTabParam(urlTabKey) ?? "deck";

  function handleSelectTab(tab: TabId) {
    setManualTab({ tab, urlKey: urlTabKey });
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("tab", tab);
        window.history.replaceState(
          window.history.state,
          "",
          `${url.pathname}${url.search}${url.hash}`
        );
      } catch {
        // Ignore history restrictions
      }
    }
  }

  return (
    <div className="bg-offwhite min-h-screen">
      <Suspense fallback={null}>
        <SearchParamsNotifier />
      </Suspense>

      {/* Hero */}
      <section className="bg-forest-900 py-14 md:py-20 relative overflow-hidden no-print print:hidden">
        <Image
          src="/images/yard/ICE-10.jpg"
          alt="Stacked Western Red Cedar and Incense Cedar lumber at Indian Creek Exchange yard in Elgin, Oregon"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-forest-900/70 to-forest-900/90"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-4">
          <p className="text-amber-400 font-bold text-xs sm:text-sm uppercase tracking-[3px] mb-3">
            Indian Creek Exchange &bull; Elgin, Oregon
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl lg:text-6xl font-bold text-white uppercase tracking-wide">
            Material Estimators
          </h1>
          <p className="mt-4 text-forest-100 text-lg md:text-xl max-w-2xl leading-relaxed">
            Real build lists &mdash; not rough guesses. Calculate cedar lumber,
            deck supports, hardware, brackets, rain-screen furring, and
            frost-depth concrete, then send your list straight to our yard for
            mill-direct pricing.
          </p>
        </div>
      </section>

      {/* Main Estimator Workspace */}
      <section className="py-10 md:py-16 print:py-0">
        <div className="max-w-5xl mx-auto px-4 print:max-w-none print:px-0">
          {/* 4-Tab Bar */}
          <div
            role="tablist"
            aria-label="Cedar lumber calculators"
            className="grid grid-cols-2 lg:grid-cols-4 gap-2 bg-white rounded-xl p-2 shadow-sm border border-gray-200 mb-8 no-print print:hidden"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  id={`tab-${tab.id}`}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`text-left px-4 py-3 rounded-lg transition-colors cursor-pointer ${
                    isActive
                      ? "bg-forest-700 text-white shadow-sm"
                      : "bg-transparent text-charcoal hover:bg-forest-50 hover:text-forest-800"
                  }`}
                >
                  <span className="block font-[family-name:var(--font-heading)] font-bold uppercase tracking-wider text-sm sm:text-base">
                    {tab.label}
                  </span>
                  <span
                    className={`block text-xs mt-0.5 leading-snug ${
                      isActive ? "text-forest-100" : "text-gray-500"
                    }`}
                  >
                    {tab.shortDesc}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
          >
            {activeTab === "deck" && <DeckEstimator />}
            {activeTab === "fence" && <FenceEstimator />}
            {activeTab === "siding" && <SidingEstimator />}
            {activeTab === "board" && <BoardFootCalculator />}
          </div>

          {/* Regional Delivery Planner + Profile Guides */}
          <div className="mt-8 grid lg:grid-cols-12 gap-6 items-start no-print print:hidden">
            <div className="lg:col-span-8">
              <DeliveryPlannerCard compact />
            </div>
            <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-forest-700">
                Compare Cedar Profiles
              </p>
              <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase tracking-wide">
                Spec Sheets &amp; Profile Diagrams
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Unsure between bevel lap, WP11 channel rustic, board &amp;
                batten, or heavy timbers? Review our millwork cross-sections and
                installation guides.
              </p>
              <Link
                href="/resources#siding-profiles"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-amber-700 transition-colors"
              >
                <span>View Profile Diagrams &amp; Guides</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>

          {/* Bottom Help Bar */}
          <div className="mt-8 bg-forest-900 text-white rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 no-print print:hidden">
            <div>
              <h2 className="font-[family-name:var(--font-heading)] text-xl sm:text-2xl font-bold uppercase tracking-wide">
                Planning a Multi-Level Deck, Cabin, or Bulk Contractor Order?
              </h2>
              <p className="text-forest-100 text-sm sm:text-base mt-1">
                Send your blueprints or lumber takeoff to our Elgin yard &mdash;
                we price full packages and deliver across Eastern Oregon &amp;
                Tri-Cities.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                href="/specialty-orders"
                className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 font-bold text-sm uppercase tracking-wider px-6 py-3.5 rounded-lg transition-colors"
              >
                Bulk &amp; Specialty Orders
              </Link>
              <a
                href="tel:+15418051190"
                className="inline-flex items-center justify-center border border-forest-400 text-white hover:bg-forest-800 font-bold text-sm px-5 py-3.5 rounded-lg transition-colors"
              >
                {TRACKED_PHONE_NUMBER}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
