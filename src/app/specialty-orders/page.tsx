"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  clearQuoteList,
  fireLeadConversion,
  getStoredAttribution,
  loadQuoteList,
  persistAttributionFromUrl,
  QUOTE_LIST_EVENT,
  TRACKED_PHONE_NUMBER,
  type QuoteListItem,
} from "@/lib/conversions";
import {
  ALL_PRODUCT_ITEMS,
  PRODUCT_CATEGORIES,
  type CatalogProductEntry,
} from "@/lib/products";
import TurnstileWidget, {
  isTurnstileClientEnabled,
} from "@/components/ui/TurnstileWidget";

const PROJECT_TYPES = [
  "Subdivision / Multi-Home Development",
  "Commercial Construction",
  "Contractor Bulk Order",
  "Specialty Species or Custom Dimension",
  "Large Fencing Project",
  "Large Decking / Siding Project",
  "Other",
] as const;

const OFFLOAD_OPTIONS = [
  "Forklift / Telehandler On Site",
  "Hand Unload / Curbside",
  "Customer Pickup at Elgin Yard",
  "Need Flatbed Delivery Quote",
] as const;

const DELIVERY_SCHEDULE_OPTIONS = [
  "Single Complete Drop",
  "Phased / Multi-Stage Drops",
  "Will-Call / Yard Hold",
] as const;

const MAX_NOTES_LENGTH = 4000;
const MAX_TAKEOFF_ROWS = 25;
const URL_CHANGE_EVENT = "icx-specialty-url-change";

interface TakeoffRow {
  rowId: string;
  name: string;
  category: string;
  sizes: string;
  quantity: string;
  notes: string;
}

interface SpecialtyPrefill {
  fromQuoteList: boolean;
  importedRows: TakeoffRow[];
  savedQuoteListCount: number;
}

const EMPTY_PREFILL: SpecialtyPrefill = {
  fromQuoteList: false,
  importedRows: [],
  savedQuoteListCount: 0,
};

function quoteItemToTakeoffRow(item: QuoteListItem): TakeoffRow {
  return {
    rowId: `ql-${item.id}`,
    name: item.name,
    category: item.category,
    sizes: item.sizes ?? "",
    quantity: item.quantity ?? "",
    notes: item.notes ?? "",
  };
}

function subscribeSpecialtyPrefill(callback: () => void): () => void {
  window.addEventListener("popstate", callback);
  window.addEventListener(URL_CHANGE_EVENT, callback);
  window.addEventListener(QUOTE_LIST_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(URL_CHANGE_EVENT, callback);
    window.removeEventListener(QUOTE_LIST_EVENT, callback);
  };
}

function getClientSpecialtyPrefillJson(): string {
  const params = new URLSearchParams(window.location.search);
  const fromParam = params.get("from");
  const quoteList = loadQuoteList();
  const fromQuoteList = fromParam === "quote-list" && quoteList.length > 0;

  if (!fromQuoteList && quoteList.length === 0) {
    return "";
  }

  const payload: SpecialtyPrefill = {
    fromQuoteList,
    importedRows: fromQuoteList
      ? quoteList.map(quoteItemToTakeoffRow)
      : [],
    savedQuoteListCount: quoteList.length,
  };
  return JSON.stringify(payload);
}

function getServerSpecialtyPrefillJson(): string {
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

function formatTakeoffForNotes(rows: TakeoffRow[]): string {
  const validRows = rows.filter((row) => row.name.trim().length > 0);
  if (validRows.length === 0) return "";
  const lines = validRows.map((row, idx) => {
    const parts: string[] = [`${idx + 1}. ${row.name.trim()}`];
    if (row.sizes.trim()) parts.push(`Sizes/Lengths: ${row.sizes.trim()}`);
    if (row.quantity.trim()) parts.push(`Qty/Units: ${row.quantity.trim()}`);
    if (row.notes.trim()) parts.push(`Spec Note: ${row.notes.trim()}`);
    return parts.join(" | ");
  });
  return [`Contractor Takeoff Schedule (${validRows.length} items):`, ...lines].join(
    "\n"
  );
}

function BuildingScaleIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M3 21h18M5 21V7l8-4v18m6 0V11l-6-3M9 9h.01M9 13h.01M9 17h.01M15 13h.01M15 17h.01"
      />
    </svg>
  );
}

function MillTimberIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M12 3l6 7h-3l4 5h-4l3 4H6l3-4H5l4-5H6l6-7zm0 16v2"
      />
    </svg>
  );
}

function DirectPhoneIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
      />
    </svg>
  );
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

export default function SpecialtyOrdersPage() {
  const prefillJson = useSyncExternalStore(
    subscribeSpecialtyPrefill,
    getClientSpecialtyPrefillJson,
    getServerSpecialtyPrefillJson
  );

  const prefill = useMemo<SpecialtyPrefill>(() => {
    if (!prefillJson) return EMPTY_PREFILL;
    try {
      return JSON.parse(prefillJson) as SpecialtyPrefill;
    } catch {
      return EMPTY_PREFILL;
    }
  }, [prefillJson]);

  const [search, setSearch] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] =
    useState<string>("all");

  // Contractor order takeoff rows (null = fall back to ?from=quote-list import)
  const [rowsOverride, setRowsOverride] = useState<TakeoffRow[] | null>(null);
  const [dismissedQuoteListBanner, setDismissedQuoteListBanner] =
    useState(false);
  const [usedQuoteListImport, setUsedQuoteListImport] = useState(false);

  // Contact & order details
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("");
  const [species, setSpecies] = useState("");
  const [quantity, setQuantity] = useState("");
  const [delivery, setDelivery] = useState("");
  const [timeline, setTimeline] = useState("");
  const [offloadType, setOffloadType] = useState<string>(OFFLOAD_OPTIONS[0]);
  const [deliverySchedule, setDeliverySchedule] = useState<string>(
    DELIVERY_SCHEDULE_OPTIONS[0]
  );
  const [tradePricingRequest, setTradePricingRequest] = useState(false);
  const [notes, setNotes] = useState("");

  // Inert honeypot state (no autofill semantics)
  const [hpConfirm, setHpConfirm] = useState("");

  // Cloudflare Turnstile state
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Capture UTM parameters and gclid on direct landing (sessionStorage only)
  useEffect(() => {
    persistAttributionFromUrl();
  }, []);

  const handleTurnstileToken = useCallback((token: string | null) => {
    setTurnstileToken(token);
  }, []);

  const turnstileRequired = isTurnstileClientEnabled();

  const takeoffRows = useMemo(
    () => rowsOverride ?? prefill.importedRows,
    [rowsOverride, prefill.importedRows]
  );

  const showImportedQuoteListBanner =
    (prefill.fromQuoteList || usedQuoteListImport) &&
    takeoffRows.length > 0 &&
    !dismissedQuoteListBanner;

  const showOptionalQuoteListImport =
    !prefill.fromQuoteList &&
    !usedQuoteListImport &&
    prefill.savedQuoteListCount > 0 &&
    !dismissedQuoteListBanner;

  const searchResults = useMemo<CatalogProductEntry[]>(() => {
    const trimmed = search.trim();
    if (trimmed.length < 2 && selectedCategoryFilter === "all") return [];

    const q = trimmed.toLowerCase();
    return ALL_PRODUCT_ITEMS.filter((item) => {
      if (
        selectedCategoryFilter !== "all" &&
        item.categoryId !== selectedCategoryFilter
      ) {
        return false;
      }
      if (q.length < 2) return true;
      const haystack = [
        item.name,
        item.spec,
        item.sizes ?? "",
        item.keywords ?? "",
        item.categoryName,
        item.categoryShortName,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [search, selectedCategoryFilter]);

  function handleAddCatalogItemToTakeoff(product: CatalogProductEntry) {
    const current = rowsOverride ?? prefill.importedRows;
    if (current.length >= MAX_TAKEOFF_ROWS) {
      return;
    }

    const exists = current.some((row) => row.rowId === `cat-${product.id}`);
    if (!exists) {
      setRowsOverride([
        ...current,
        {
          rowId: `cat-${product.id}`,
          name: product.name,
          category: product.categoryShortName,
          sizes: product.sizes ?? "",
          quantity: "",
          notes: "",
        },
      ]);
    }

    if (!species.trim()) {
      setSpecies(product.name);
    }

    const formEl = document.getElementById("specialty-order-form");
    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleImportSavedQuoteList() {
    const saved = loadQuoteList();
    if (saved.length === 0) return;
    const imported = saved.map(quoteItemToTakeoffRow);
    const current = rowsOverride ?? prefill.importedRows;
    const existingIds = new Set(current.map((r) => r.rowId));
    const merged = [
      ...current,
      ...imported.filter((row) => !existingIds.has(row.rowId)),
    ].slice(0, MAX_TAKEOFF_ROWS);
    setRowsOverride(merged);
    setUsedQuoteListImport(true);
    setDismissedQuoteListBanner(false);
    if (!projectType) {
      setProjectType("Contractor Bulk Order");
    }
  }

  function handleClearImportedList() {
    setRowsOverride([]);
    setDismissedQuoteListBanner(true);
    setUsedQuoteListImport(false);
    clearQuoteList();
  }

  function handleAddCustomTakeoffRow() {
    const current = rowsOverride ?? prefill.importedRows;
    if (current.length >= MAX_TAKEOFF_ROWS) return;
    const rowId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setRowsOverride([
      ...current,
      {
        rowId,
        name: "",
        category: "Custom Spec",
        sizes: "",
        quantity: "",
        notes: "",
      },
    ]);
  }

  function handleUpdateTakeoffRow(
    rowId: string,
    field: keyof Pick<TakeoffRow, "name" | "sizes" | "quantity" | "notes">,
    value: string
  ) {
    const current = rowsOverride ?? prefill.importedRows;
    setRowsOverride(
      current.map((row) =>
        row.rowId === rowId ? { ...row, [field]: value } : row
      )
    );
  }

  function handleRemoveTakeoffRow(rowId: string) {
    const current = rowsOverride ?? prefill.importedRows;
    setRowsOverride(current.filter((row) => row.rowId !== rowId));
  }

  function handleResetForm() {
    setName("");
    setCompany("");
    setPhone("");
    setEmail("");
    setProjectType("");
    setSpecies("");
    setQuantity("");
    setDelivery("");
    setTimeline("");
    setOffloadType(OFFLOAD_OPTIONS[0]);
    setDeliverySchedule(DELIVERY_SCHEDULE_OPTIONS[0]);
    setTradePricingRequest(false);
    setNotes("");
    setRowsOverride([]);
    setDismissedQuoteListBanner(true);
    setUsedQuoteListImport(false);
    setHpConfirm("");
    setTurnstileToken(null);
    setTurnstileReset((prev) => prev + 1);
    setError("");
    setSubmitted(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (turnstileRequired && !turnstileToken) {
      setError(
        "Please complete the quick security verification check below before submitting your inquiry."
      );
      return;
    }

    setSending(true);

    const takeoffSummary = formatTakeoffForNotes(takeoffRows);
    const trimmedNotes = notes.trim();
    const combinedNotes = [takeoffSummary, trimmedNotes]
      .filter(Boolean)
      .join("\n\n---\n\n")
      .slice(0, MAX_NOTES_LENGTH);

    const effectiveSpecies =
      species.trim() ||
      takeoffRows
        .map((row) => row.name.trim())
        .filter(Boolean)
        .slice(0, 3)
        .join(", ")
        .slice(0, 150);

    const attribution = getStoredAttribution();
    const requestBody = {
      name: name.trim(),
      company: company.trim(),
      phone: phone.trim(),
      email: email.trim(),
      projectType,
      species: effectiveSpecies,
      quantity: quantity.trim(),
      delivery: delivery.trim(),
      timeline: timeline.trim(),
      offloadType,
      deliverySchedule,
      tradePricingRequest,
      notes: combinedNotes,
      ice_hp_confirm: hpConfirm,
      ...(turnstileToken ? { turnstileToken } : {}),
      ...attribution,
    };

    try {
      const res = await fetch("/api/specialty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const payload = (await res.json().catch(() => null)) as {
        success?: boolean;
        ignored?: boolean;
        error?: string;
      } | null;

      if (res.ok) {
        // Only fire Google Ads lead conversion for genuine human submissions
        if (!payload?.ignored) {
          fireLeadConversion(
            { email: requestBody.email, phone: requestBody.phone },
            { leadType: "specialty" }
          );
          if (prefill.fromQuoteList || usedQuoteListImport) {
            clearQuoteList();
          }
        }
        setSubmitted(true);
      } else {
        setError(
          payload?.error ||
            `Something went wrong sending your inquiry. Please call us at ${TRACKED_PHONE_NUMBER}.`
        );
        // Refresh single-use Turnstile token on server rejection
        setTurnstileToken(null);
        setTurnstileReset((prev) => prev + 1);
      }
    } catch {
      setError(
        `Unable to reach our server right now. Please call us directly at ${TRACKED_PHONE_NUMBER}.`
      );
      setTurnstileToken(null);
      setTurnstileReset((prev) => prev + 1);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="bg-offwhite min-h-screen">
      <Suspense fallback={null}>
        <SearchParamsNotifier />
      </Suspense>

      {/* Print-Only Branded Contractor Material Takeoff Worksheet */}
      <div className="hidden print:block p-6 bg-white text-black">
        <div className="border-b-2 border-forest-900 pb-4 mb-5 flex items-end justify-between">
          <div>
            <p className="font-[family-name:var(--font-heading)] text-2xl font-bold uppercase tracking-wide">
              Indian Creek Exchange &mdash; Contractor Material Takeoff Worksheet
            </p>
            <p className="text-xs text-gray-700 mt-1">
              810 Inkwood St, Elgin, OR 97827 &bull; {TRACKED_PHONE_NUMBER} &bull;
              www.indian-creek-exchange.com
            </p>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-600">
            Mill-Direct Wholesale Desk
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs border border-gray-300 rounded p-3 mb-5">
          <div>
            <strong>Contact / Company:</strong>{" "}
            {[name.trim(), company.trim()].filter(Boolean).join(" — ") ||
              "______________________________"}
          </div>
          <div>
            <strong>Phone / Email:</strong>{" "}
            {[phone.trim(), email.trim()].filter(Boolean).join(" / ") ||
              "______________________________"}
          </div>
          <div>
            <strong>Job Site / Delivery:</strong>{" "}
            {delivery.trim() || "______________________________"}
          </div>
          <div>
            <strong>Project Type:</strong>{" "}
            {projectType || "______________________________"}
          </div>
          <div>
            <strong>Offload / Site Access:</strong> {offloadType}
          </div>
          <div>
            <strong>Delivery Timing:</strong> {deliverySchedule}
            {timeline.trim() ? ` (${timeline.trim()})` : ""}
          </div>
          <div>
            <strong>Trade / Unit Pricing Requested:</strong>{" "}
            {tradePricingRequest ? "Yes — Repeat Contractor" : "Standard Quote"}
          </div>
          <div>
            <strong>Primary Species / Qty:</strong>{" "}
            {[species.trim(), quantity.trim()].filter(Boolean).join(" — ") ||
              "See table below"}
          </div>
        </div>

        <table className="w-full border-collapse border border-gray-400 text-xs mb-5">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-400 px-2.5 py-2 text-left w-8">
                #
              </th>
              <th className="border border-gray-400 px-2.5 py-2 text-left">
                Product / Species / Profile
              </th>
              <th className="border border-gray-400 px-2.5 py-2 text-left w-36">
                Dimensions / Lengths
              </th>
              <th className="border border-gray-400 px-2.5 py-2 text-left w-32">
                Qty / Units / BF
              </th>
              <th className="border border-gray-400 px-2.5 py-2 text-left">
                Grade / Milling Notes
              </th>
            </tr>
          </thead>
          <tbody>
            {(takeoffRows.length > 0
              ? takeoffRows
              : Array.from({ length: 8 }, (_, idx) => ({
                  rowId: `blank-${idx}`,
                  name: "",
                  category: "",
                  sizes: "",
                  quantity: "",
                  notes: "",
                }))
            ).map((row, idx) => (
              <tr key={row.rowId}>
                <td className="border border-gray-400 px-2.5 py-2.5">
                  {idx + 1}
                </td>
                <td className="border border-gray-400 px-2.5 py-2.5 font-medium">
                  {row.name}
                </td>
                <td className="border border-gray-400 px-2.5 py-2.5">
                  {row.sizes}
                </td>
                <td className="border border-gray-400 px-2.5 py-2.5">
                  {row.quantity}
                </td>
                <td className="border border-gray-400 px-2.5 py-2.5">
                  {row.notes}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {notes.trim() && (
          <div className="border border-gray-300 rounded p-3 text-xs">
            <p className="font-bold uppercase tracking-wider mb-1">
              Additional Job-Site &amp; Phasing Notes:
            </p>
            <p className="whitespace-pre-wrap leading-relaxed">{notes.trim()}</p>
          </div>
        )}
      </div>

      {/* Hero */}
      <section className="bg-forest-900 py-16 md:py-24 relative overflow-hidden no-print print:hidden">
        <Image
          src="/images/yard/ICE-10.jpg"
          alt="Truckload cedar lumber inventory and custom timbers at Indian Creek Exchange yard in Elgin, Oregon"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-forest-900/65 to-forest-900/95"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <p className="text-amber-400 font-bold text-xs sm:text-sm uppercase tracking-[4px] mb-4">
            For Builders &amp; Contractors
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-5xl sm:text-6xl lg:text-7xl font-bold text-white uppercase tracking-wide mb-6 leading-none">
            All Cedar.
            <br />
            Any Volume.
          </h1>
          <p className="text-forest-100 text-lg sm:text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed mb-4">
            The Elgin yard is the access point &mdash; not the limit. Indian
            Creek Exchange sources direct from the mill. There is no order too
            large.
          </p>
          <p className="text-forest-200 text-base sm:text-lg max-w-2xl mx-auto">
            Subdivision builders, commercial contractors, and large-scale
            buyers: search our complete mill catalog below, build a takeoff
            table, or submit a bulk &amp; specialty order directly.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#specialty-order-form"
              className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 font-bold text-sm uppercase tracking-wider px-7 py-3.5 rounded-lg transition-colors shadow-sm"
            >
              Submit Bulk / Specialty Order
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 border border-forest-400 text-white hover:bg-forest-800 font-bold text-sm uppercase tracking-wider px-5 py-3.5 rounded-lg transition-colors cursor-pointer"
            >
              <PrinterIcon />
              <span>Print Takeoff Worksheet</span>
            </button>
            <span className="text-forest-200 text-sm">
              Wholesale desk:{" "}
              <a
                href="tel:+15418051190"
                className="font-bold text-white hover:text-amber-400 underline underline-offset-4 transition-colors"
              >
                {TRACKED_PHONE_NUMBER}
              </a>
            </span>
          </div>
        </div>
      </section>

      {/* Live Inventory Search (Synced Directly With Shared src/lib/products.ts) */}
      <section
        id="inventory-search"
        className="scroll-mt-32 bg-white border-b border-gray-200 py-10 no-print print:hidden"
      >
        <div className="max-w-4xl mx-auto px-4">
          <label
            htmlFor="specialty-inventory-search"
            className="block text-center text-xs font-bold uppercase tracking-widest text-gray-500 mb-3"
          >
            Search Our Complete Elgin Yard &amp; Mill Catalog (
            {ALL_PRODUCT_ITEMS.length} Profiles &amp; Products)
          </label>
          <div className="relative">
            <input
              id="specialty-inventory-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. 4x4, 4x10, 8x8, Alaskan Yellow Cedar, Blue Stain Pine, bevel siding, WP11, Eco Wood..."
              className="w-full border-2 border-gray-200 focus:border-forest-600 rounded-xl px-5 py-4 pl-12 pr-12 text-charcoal text-base sm:text-lg outline-none transition-colors shadow-sm"
            />
            <svg
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear inventory search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full text-gray-500 hover:text-charcoal hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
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

          {/* Quick Category Pills from shared PRODUCT_CATEGORIES */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategoryFilter("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border ${
                selectedCategoryFilter === "all"
                  ? "bg-forest-800 text-white border-forest-800"
                  : "bg-offwhite text-charcoal border-gray-300 hover:border-forest-500"
              }`}
            >
              All Categories
            </button>
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategoryFilter(category.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border ${
                  selectedCategoryFilter === category.id
                    ? "bg-forest-800 text-white border-forest-800"
                    : "bg-offwhite text-charcoal border-gray-300 hover:border-forest-500"
                }`}
              >
                {category.shortName}
              </button>
            ))}
          </div>

          {(search.trim().length >= 2 || selectedCategoryFilter !== "all") && (
            <div className="mt-4">
              {searchResults.length > 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl shadow-md overflow-hidden">
                  <div className="px-5 py-2.5 bg-forest-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-forest-800 flex items-center justify-between gap-2">
                    <span>
                      {searchResults.length}{" "}
                      {searchResults.length === 1
                        ? "Matching Product"
                        : "Matching Products"}
                    </span>
                    <span className="font-normal normal-case tracking-normal text-forest-700">
                      Click &ldquo;Add to Takeoff&rdquo; to populate the bulk
                      order worksheet below
                    </span>
                  </div>
                  <div className="divide-y divide-gray-100 max-h-[380px] overflow-y-auto">
                    {searchResults.map((product) => (
                      <div
                        key={product.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5 hover:bg-forest-50/60 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="w-2 h-2 rounded-full bg-forest-600 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="text-charcoal font-semibold text-sm sm:text-base">
                              {product.name}
                            </span>
                            <span className="text-[11px] font-bold uppercase tracking-wider bg-forest-50 text-forest-800 border border-forest-200 px-2 py-0.5 rounded">
                              {product.categoryShortName}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1 pl-4 leading-snug">
                            {product.spec}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 pl-4 sm:pl-0 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAddCatalogItemToTakeoff(product)}
                            className="text-xs font-bold uppercase tracking-wider text-forest-700 hover:text-forest-900 cursor-pointer whitespace-nowrap"
                          >
                            + Add to Takeoff &darr;
                          </button>
                          <Link
                            href={`/quote?project=${encodeURIComponent(product.name)}`}
                            className="text-xs font-bold uppercase tracking-wider text-amber-700 hover:text-amber-800 whitespace-nowrap"
                          >
                            Quick Quote &rarr;
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex items-start gap-3">
                  <svg
                    className="w-5 h-5 text-amber-700 mt-0.5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <p className="font-semibold text-amber-900">
                      Not listed &mdash; that&apos;s exactly what our wholesale
                      desk is for.
                    </p>
                    <p className="text-amber-800 text-sm mt-1">
                      We source custom dimensions, specialty cedar grades, and
                      full mill runs. Fill out the specialty order form below
                      and our team will contact you directly.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Value Props (Crisp SVG Icons) */}
      <section className="py-12 bg-offwhite no-print print:hidden">
        <div className="max-w-5xl mx-auto px-4 grid sm:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="w-12 h-12 rounded-xl bg-forest-50 border border-forest-200 text-forest-700 flex items-center justify-center mb-4">
              <BuildingScaleIcon />
            </div>
            <h2 className="font-[family-name:var(--font-heading)] font-bold text-charcoal text-lg uppercase tracking-wide mb-2">
              Subdivision Scale
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              20 homes or 200 &mdash; we work directly with subdivision builders
              and coordinate phased delivery schedules on your timeline.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="w-12 h-12 rounded-xl bg-forest-50 border border-forest-200 text-forest-700 flex items-center justify-center mb-4">
              <MillTimberIcon />
            </div>
            <h2 className="font-[family-name:var(--font-heading)] font-bold text-charcoal text-lg uppercase tracking-wide mb-2">
              Full Mill Access
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Our yard at 810 Inkwood St in Elgin is the storefront. The mill
              supply chain behind it has no volume ceiling &mdash; Western Red
              Cedar, Incense Cedar, Alaskan Yellow Cedar, Redwood, and Specialty
              Pine.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="w-12 h-12 rounded-xl bg-forest-50 border border-forest-200 text-forest-700 flex items-center justify-center mb-4">
              <DirectPhoneIcon />
            </div>
            <h2 className="font-[family-name:var(--font-heading)] font-bold text-charcoal text-lg uppercase tracking-wide mb-2">
              Direct Wholesale Contact
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              No layers of brokers or middlemen. Submit your specs below or call{" "}
              <a
                href="tel:+15418051190"
                className="font-bold text-forest-800 hover:text-amber-700 transition-colors"
              >
                {TRACKED_PHONE_NUMBER}
              </a>{" "}
              to speak straight with our wholesale team.
            </p>
          </div>
        </div>
      </section>

      {/* Specialty Order & Contractor Desk Form */}
      <section
        id="specialty-order-form"
        className="scroll-mt-32 py-14 md:py-20 bg-white border-t border-gray-200 no-print print:hidden"
      >
        <div className="max-w-4xl mx-auto px-4">
          {submitted ? (
            <div className="bg-offwhite rounded-2xl border border-gray-200 p-8 sm:p-12 text-center">
              <div
                className="w-20 h-20 bg-forest-50 text-forest-700 rounded-full flex items-center justify-center mx-auto mb-6 border border-forest-200"
                aria-hidden="true"
              >
                <svg
                  className="w-10 h-10"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-charcoal uppercase tracking-wide mb-3">
                Specialty Order Inquiry Sent
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed max-w-lg mx-auto mb-8">
                Our wholesale team has received your takeoff specs and will
                contact you directly with mill-direct volume pricing and lead
                times.
              </p>
              <div className="bg-white rounded-xl p-5 border border-gray-200 max-w-md mx-auto">
                <p className="text-sm text-gray-600">
                  Need to discuss freight or phasing right away? Call us:
                </p>
                <p className="mt-2">
                  <a
                    href="tel:+15418051190"
                    className="font-bold text-forest-800 text-xl hover:text-amber-700 transition-colors"
                  >
                    {TRACKED_PHONE_NUMBER}
                  </a>
                </p>
              </div>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 border border-forest-700 text-forest-800 hover:bg-forest-50 font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  <PrinterIcon />
                  <span>Print Copy of Takeoff</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="text-sm font-bold uppercase tracking-wider text-forest-800 hover:text-amber-700 transition-colors cursor-pointer"
                >
                  Submit Another Specialty Order
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[2.5px] text-forest-700 mb-1.5">
                    Contractor &amp; Volume Supply Desk
                  </p>
                  <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide">
                    Specialty &amp; Bulk Order Form
                  </h2>
                  <p className="text-gray-600 text-sm sm:text-base mt-1 max-w-2xl">
                    For truckload volume, phased subdivision drops, custom
                    milling, and contractor unit pricing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 border-2 border-forest-700 text-forest-800 hover:bg-forest-50 font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
                >
                  <PrinterIcon />
                  <span>Print Takeoff Worksheet</span>
                </button>
              </div>

              {/* Quote List Import Banner */}
              {showImportedQuoteListBanner && (
                <div className="mb-6 bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-amber-950">
                    <strong>
                      Imported {takeoffRows.length}{" "}
                      {takeoffRows.length === 1 ? "item" : "items"} from your
                      Project Quote List
                    </strong>{" "}
                    into the contractor takeoff table below.
                  </p>
                  <button
                    type="button"
                    onClick={handleClearImportedList}
                    className="text-xs font-bold uppercase tracking-wider text-amber-900 hover:text-forest-900 underline self-start sm:self-center shrink-0 cursor-pointer"
                  >
                    Clear imported list
                  </button>
                </div>
              )}

              {/* Optional 1-click import if Quote List exists in localStorage */}
              {showOptionalQuoteListImport && (
                <div className="mb-6 bg-wood-50 border border-wood-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-charcoal">
                    You have{" "}
                    <strong>
                      {prefill.savedQuoteListCount}{" "}
                      {prefill.savedQuoteListCount === 1 ? "item" : "items"}
                    </strong>{" "}
                    saved in your Project Quote List from the catalog.
                  </p>
                  <button
                    type="button"
                    onClick={handleImportSavedQuoteList}
                    className="text-xs font-bold uppercase tracking-wider bg-forest-700 hover:bg-forest-800 text-white px-4 py-2 rounded-lg transition-colors self-start sm:self-center shrink-0 cursor-pointer"
                  >
                    Populate Order Table
                  </button>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 sm:p-10"
              >
                {/* Inert honeypot outside space-y-6 so Tailwind v4 never injects extra margin */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="specialty-ice-hp-confirm">
                    Leave this field blank
                  </label>
                  <input
                    type="text"
                    id="specialty-ice-hp-confirm"
                    name="ice_hp_confirm"
                    value={hpConfirm}
                    onChange={(e) => setHpConfirm(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-6">
                  {/* Interactive Contractor Order Takeoff Table */}
                  <div className="rounded-xl border border-forest-200 bg-forest-50/40 p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div>
                        <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-forest-900 uppercase tracking-wide">
                          Order Takeoff Table{" "}
                          <span className="font-sans text-xs font-semibold normal-case text-forest-700">
                            ({takeoffRows.length}{" "}
                            {takeoffRows.length === 1 ? "line" : "lines"})
                          </span>
                        </h3>
                        <p className="text-xs text-gray-600 mt-0.5">
                          Add items from the catalog search above, import your
                          Project Quote List, or add custom lines below.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddCustomTakeoffRow}
                        disabled={takeoffRows.length >= MAX_TAKEOFF_ROWS}
                        className="text-xs font-bold uppercase tracking-wider bg-white border border-forest-600 text-forest-800 hover:bg-forest-700 hover:text-white disabled:opacity-50 px-3.5 py-2 rounded-lg transition-colors self-start sm:self-auto cursor-pointer disabled:cursor-not-allowed"
                      >
                        + Add Line Item
                      </button>
                    </div>

                    {takeoffRows.length > 0 ? (
                      <div className="space-y-2.5">
                        {takeoffRows.map((row, index) => (
                          <div
                            key={row.rowId}
                            className="bg-white rounded-lg border border-gray-200 p-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
                          >
                            <div className="md:col-span-5">
                              <label
                                htmlFor={`takeoff-name-${row.rowId}`}
                                className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1"
                              >
                                Line {index + 1}: Product / Profile
                              </label>
                              <input
                                id={`takeoff-name-${row.rowId}`}
                                type="text"
                                maxLength={160}
                                value={row.name}
                                onChange={(e) =>
                                  handleUpdateTakeoffRow(
                                    row.rowId,
                                    "name",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g. 4x10 WRC Timbers or 1x6 IC Fencing"
                                className="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-600"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label
                                htmlFor={`takeoff-sizes-${row.rowId}`}
                                className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1"
                              >
                                Lengths / Spec
                              </label>
                              <input
                                id={`takeoff-sizes-${row.rowId}`}
                                type="text"
                                maxLength={100}
                                value={row.sizes}
                                onChange={(e) =>
                                  handleUpdateTakeoffRow(
                                    row.rowId,
                                    "sizes",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g. 16', STK, rough"
                                className="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-600"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label
                                htmlFor={`takeoff-qty-${row.rowId}`}
                                className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1"
                              >
                                Qty / Units
                              </label>
                              <input
                                id={`takeoff-qty-${row.rowId}`}
                                type="text"
                                maxLength={80}
                                value={row.quantity}
                                onChange={(e) =>
                                  handleUpdateTakeoffRow(
                                    row.rowId,
                                    "quantity",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g. 4 units / 2,400 LF"
                                className="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-600"
                              />
                            </div>
                            <div className="md:col-span-1 flex md:justify-end md:pt-4">
                              <button
                                type="button"
                                onClick={() => handleRemoveTakeoffRow(row.rowId)}
                                aria-label={`Remove line ${index + 1}`}
                                className="text-xs font-bold text-red-700 hover:text-red-900 px-2 py-1 rounded hover:bg-red-50 transition-colors cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-forest-800 bg-white border border-dashed border-forest-300 rounded-lg px-4 py-3">
                        No takeoff lines added yet &mdash; search the catalog
                        above and click <strong>+ Add to Takeoff</strong>, click{" "}
                        <strong>+ Add Line Item</strong>, or simply summarize
                        your order in the fields below.
                      </p>
                    )}
                  </div>

                  {/* Name + Company */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="specialty-name"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Contact Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        id="specialty-name"
                        name="name"
                        required
                        maxLength={100}
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Smith"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="specialty-company"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Company Name
                      </label>
                      <input
                        type="text"
                        id="specialty-company"
                        name="company"
                        maxLength={150}
                        autoComplete="organization"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Smith Builders LLC"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Phone + Email */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="specialty-phone"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Phone <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="tel"
                        id="specialty-phone"
                        name="phone"
                        required
                        maxLength={35}
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(541) 555-0199"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="specialty-email"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        type="email"
                        id="specialty-email"
                        name="email"
                        maxLength={254}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@smithbuilders.com"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Project Type */}
                  <div>
                    <label
                      htmlFor="specialty-projectType"
                      className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                    >
                      Project Type <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="specialty-projectType"
                        name="projectType"
                        required
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors appearance-none pr-10"
                      >
                        <option value="" disabled>
                          Select project type
                        </option>
                        {PROJECT_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <div
                        className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-gray-500"
                        aria-hidden="true"
                      >
                        <svg
                          className="fill-current h-4 w-4"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Species + Quantity */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="specialty-species"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Species / Material Needed
                      </label>
                      <input
                        type="text"
                        id="specialty-species"
                        name="species"
                        maxLength={150}
                        value={species}
                        onChange={(e) => setSpecies(e.target.value)}
                        placeholder="e.g. Western Red Cedar, 4x10 timbers, Clear VG"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="specialty-quantity"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Estimated Quantity
                      </label>
                      <input
                        type="text"
                        id="specialty-quantity"
                        name="quantity"
                        maxLength={100}
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        placeholder="e.g. 10,000 BF, 3 truckloads"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Delivery + Timeline */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="specialty-delivery"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Delivery Location{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        id="specialty-delivery"
                        name="delivery"
                        required
                        maxLength={200}
                        value={delivery}
                        onChange={(e) => setDelivery(e.target.value)}
                        placeholder="City, State or ZIP"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="specialty-timeline"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Timeline
                      </label>
                      <input
                        type="text"
                        id="specialty-timeline"
                        name="timeline"
                        maxLength={100}
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        placeholder="e.g. Spring 2027, ASAP, 3–6 months"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Contractor Desk Logistics: Offload / Site Access & Delivery Timing */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="specialty-offloadType"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Offload / Site Access
                      </label>
                      <div className="relative">
                        <select
                          id="specialty-offloadType"
                          name="offloadType"
                          value={offloadType}
                          onChange={(e) => setOffloadType(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors appearance-none pr-10"
                        >
                          {OFFLOAD_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <div
                          className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-gray-500"
                          aria-hidden="true"
                        >
                          <svg
                            className="fill-current h-4 w-4"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="specialty-deliverySchedule"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Delivery Timing
                      </label>
                      <div className="relative">
                        <select
                          id="specialty-deliverySchedule"
                          name="deliverySchedule"
                          value={deliverySchedule}
                          onChange={(e) => setDeliverySchedule(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors appearance-none pr-10"
                        >
                          {DELIVERY_SCHEDULE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <div
                          className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-gray-500"
                          aria-hidden="true"
                        >
                          <svg
                            className="fill-current h-4 w-4"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Repeat Contractor Trade/Unit Pricing Checkbox */}
                  <label
                    htmlFor="specialty-trade-pricing"
                    className="flex items-start gap-3 bg-forest-50/70 border border-forest-200 rounded-xl p-4 cursor-pointer hover:border-forest-400 transition-colors"
                  >
                    <input
                      id="specialty-trade-pricing"
                      name="tradePricingRequest"
                      type="checkbox"
                      checked={tradePricingRequest}
                      onChange={(e) => setTradePricingRequest(e.target.checked)}
                      className="mt-0.5 w-5 h-5 accent-forest-700 rounded border-gray-300 cursor-pointer shrink-0"
                    />
                    <span className="text-sm text-forest-900 leading-snug">
                      <strong className="block">
                        I am a repeat contractor / builder &mdash; include
                        trade/unit pricing options
                      </strong>
                      <span className="text-xs text-forest-700 mt-0.5 block">
                        Our wholesale team will include full-unit and repeat
                        contractor mill pricing tiers alongside your project
                        quote.
                      </span>
                    </span>
                  </label>

                  {/* Notes */}
                  <div>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <label
                        htmlFor="specialty-notes"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700"
                      >
                        Additional Details
                      </label>
                      <span className="text-xs text-gray-500 tabular-nums">
                        {notes.length}/{MAX_NOTES_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="specialty-notes"
                      name="notes"
                      rows={5}
                      maxLength={MAX_NOTES_LENGTH}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Specs, dimensions, grades, custom milling profile, phasing schedule, or job-site unloading requirements..."
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors resize-y"
                    />
                  </div>

                  {/* Cloudflare Turnstile (renders null cleanly when unset) */}
                  <TurnstileWidget
                    action="specialty"
                    onToken={handleTurnstileToken}
                    resetSignal={turnstileReset}
                  />

                  {error && (
                    <div
                      role="alert"
                      className="bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 text-sm font-medium"
                    >
                      {error}
                    </div>
                  )}

                  <div>
                    <button
                      type="submit"
                      disabled={
                        sending || (turnstileRequired && !turnstileToken)
                      }
                      className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-forest-900 py-4 px-6 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase text-lg transition-colors shadow-sm flex justify-center items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span>
                        {sending
                          ? "Sending Inquiry..."
                          : "Submit Specialty Order"}
                      </span>
                      {!sending && (
                        <svg
                          className="w-5 h-5"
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
                      )}
                    </button>
                    <p className="text-xs text-gray-500 text-center mt-3 leading-relaxed">
                      Your order inquiry goes directly to our Elgin wholesale
                      desk &mdash; never shared with third parties. See our{" "}
                      <Link
                        href="/privacy"
                        className="underline hover:text-forest-800"
                      >
                        Privacy Policy
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/terms"
                        className="underline hover:text-forest-800"
                      >
                        Terms of Service
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
