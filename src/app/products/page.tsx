"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_VIDEOS,
  type ProductCategory,
  type ProductItem,
} from "@/lib/products";
import {
  addQuoteListItem,
  clearQuoteList,
  loadQuoteList,
  MAX_QUOTE_LIST_ITEMS,
  removeQuoteListItem,
  updateQuoteListItem,
  type QuoteListItem,
} from "@/lib/conversions";

interface LightboxPhoto {
  src: string;
  alt: string;
  caption?: string;
}

const SIDING_PROFILES_LEGEND = [
  {
    name: "Bevel / Lap Siding",
    note: "Overlapping tapered horizontal boards — classic shedding & deep shadow lines.",
  },
  {
    name: "Board & Batten",
    note: "Wide vertical boards with narrow battens over seams — iconic ranch & barn look.",
  },
  {
    name: "Shiplap & WP11",
    note: "Rabbeted channel profiles with uniform reveal gaps for modern or rustic walls.",
  },
  {
    name: "WP4 T&G Paneling",
    note: "Interlocking tongue-and-groove V-edge boards for ceilings, soffits, and walls.",
  },
] as const;

const COMMON_GRADES = [
  "All",
  "Clear",
  "STK",
  "Pecky",
  "Standard",
  "Premium",
  "Outs",
] as const;

const QUOTE_LIST_STORAGE_KEY = "ice_quote_list";
const QUOTE_LIST_CHANGE_EVENT = "ice-quote-list-change";
const EMPTY_QUOTE_LIST_SNAPSHOT = "[]";

function subscribeQuoteList(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(QUOTE_LIST_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(QUOTE_LIST_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getQuoteListSnapshot(): string {
  if (typeof window === "undefined") return EMPTY_QUOTE_LIST_SNAPSHOT;
  try {
    return (
      window.localStorage.getItem(QUOTE_LIST_STORAGE_KEY) ??
      EMPTY_QUOTE_LIST_SNAPSHOT
    );
  } catch {
    return EMPTY_QUOTE_LIST_SNAPSHOT;
  }
}

function getQuoteListServerSnapshot(): string {
  return EMPTY_QUOTE_LIST_SNAPSHOT;
}

/**
 * Safari < 16.4 safe lumber dimension extraction (strictly ZERO lookbehinds).
 * Matches fractional and whole nominal lumber dimensions such as 3/8x6, 3/4x8,
 * 5/4x6, 1x4, 2x10, 4x8, and 8x8 while ignoring foot sizes like 4'x8'.
 */
const DIMENSION_TOKEN_SOURCE =
  "(?:^|[^0-9/'’])((?:5\\/4|3\\/4|3\\/8|[1-9]\\d?)\\s*[x×]\\s*[1-9]\\d?)(?=$|[^0-9/'’])";

function extractItemDimensions(item: ProductItem): string[] {
  const source = `${item.sizes ?? ""} ${item.name}`.replace(
    /(\d+\s*[x×]\s*\d+)\//gi,
    "$1 "
  );
  const re = new RegExp(DIMENSION_TOKEN_SOURCE, "gi");
  const found = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = re.exec(source)) !== null) {
    const normalized = match[1]
      .replace(/\s+/g, "")
      .replace(/×/g, "x")
      .toLowerCase();
    found.add(normalized);
  }

  return Array.from(found);
}

function parseDimensionPart(part: string): number {
  if (part.includes("/")) {
    const [numStr, denStr] = part.split("/");
    const num = Number(numStr);
    const den = Number(denStr);
    return den > 0 ? num / den : Number.MAX_SAFE_INTEGER;
  }
  const parsed = Number(part);
  return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
}

function compareDimensionsNumerically(a: string, b: string): number {
  const [aThick = "", aWidth = ""] = a.split("x");
  const [bThick = "", bWidth = ""] = b.split("x");

  const thickDiff = parseDimensionPart(aThick) - parseDimensionPart(bThick);
  if (thickDiff !== 0) return thickDiff;

  const widthDiff = parseDimensionPart(aWidth) - parseDimensionPart(bWidth);
  if (widthDiff !== 0) return widthDiff;

  return a.localeCompare(b);
}

function formatDimensionLabel(dim: string): string {
  return dim === "All" ? "All Sizes" : dim.replace(/x/g, "×");
}

function getQuoteProjectForCategory(category: ProductCategory): string {
  switch (category.id) {
    case "lumber":
      return "Beams & Structural";
    case "siding":
      return "Cedar Siding";
    case "decking":
      return "Cedar Decking";
    case "fencing":
      return "Cedar Fencing";
    default:
      return "Custom Milling";
  }
}

function getQuoteProjectForVideoCategory(category: string): string {
  const normalized = category.toLowerCase();
  if (normalized.includes("siding") || normalized.includes("panel")) {
    return "Cedar Siding";
  }
  if (
    normalized.includes("fenc") ||
    normalized.includes("post") ||
    normalized.includes("rail")
  ) {
    return "Cedar Fencing";
  }
  if (normalized.includes("deck")) {
    return "Cedar Decking";
  }
  if (normalized.includes("timber") || normalized.includes("beam")) {
    return "Beams & Structural";
  }
  return "Custom Milling";
}

function QuoteListDrawerRow({
  item,
  onRemove,
}: {
  item: QuoteListItem;
  onRemove: (id: string) => void;
}) {
  const [quantity, setQuantity] = useState<string>(item.quantity);
  const [notes, setNotes] = useState<string>(item.notes ?? "");

  return (
    <div className="rounded-xl border border-gray-200 bg-offwhite p-3.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-forest-700 bg-forest-100 px-2 py-0.5 rounded mb-1">
            {item.category}
          </span>
          <h4 className="font-bold text-charcoal text-sm leading-snug">
            {item.name}
          </h4>
          {item.sizes && (
            <p className="text-[11px] text-gray-500 mt-0.5">
              Sizes: {item.sizes.replace(/x/g, "×")}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.name} from quote list`}
          className="text-gray-400 hover:text-red-600 p-1 rounded transition-colors cursor-pointer shrink-0"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label
            htmlFor={`ql-qty-${item.id}`}
            className="block text-[11px] font-semibold text-gray-600 mb-0.5"
          >
            Qty / Lengths (optional)
          </label>
          <input
            id={`ql-qty-${item.id}`}
            type="text"
            value={quantity}
            maxLength={80}
            placeholder="e.g. 120 boards, 8 ft"
            onChange={(e) => {
              const nextVal = e.target.value;
              setQuantity(nextVal);
              updateQuoteListItem(item.id, { quantity: nextVal });
            }}
            onBlur={() => {
              const trimmed = quantity.trim();
              setQuantity(trimmed);
              updateQuoteListItem(item.id, { quantity: trimmed });
            }}
            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-charcoal placeholder:text-gray-400 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 outline-none"
          />
        </div>
        <div>
          <label
            htmlFor={`ql-notes-${item.id}`}
            className="block text-[11px] font-semibold text-gray-600 mb-0.5"
          >
            Grade / Notes (optional)
          </label>
          <input
            id={`ql-notes-${item.id}`}
            type="text"
            value={notes}
            maxLength={160}
            placeholder="e.g. STK, dog-ear, rough"
            onChange={(e) => {
              const nextVal = e.target.value;
              setNotes(nextVal);
              updateQuoteListItem(item.id, { notes: nextVal });
            }}
            onBlur={() => {
              const trimmed = notes.trim();
              setNotes(trimmed);
              updateQuoteListItem(item.id, { notes: trimmed });
            }}
            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-charcoal placeholder:text-gray-400 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 outline-none"
          />
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [selectedPhoto, setSelectedPhoto] = useState<LightboxPhoto | null>(
    null
  );
  const [activeCategory, setActiveCategory] = useState<string>("lumber");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeDimFilter, setActiveDimFilter] = useState<string>("All");
  const [activeGradeFilter, setActiveGradeFilter] = useState<string>("All");
  const [showProfileDetails, setShowProfileDetails] = useState<boolean>(true);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [isQuoteDrawerOpen, setIsQuoteDrawerOpen] = useState<boolean>(false);

  // Hydration-safe Quote List subscription via useSyncExternalStore
  const quoteListSnapshot = useSyncExternalStore(
    subscribeQuoteList,
    getQuoteListSnapshot,
    getQuoteListServerSnapshot
  );

  const quoteList = useMemo<QuoteListItem[]>(() => {
    if (quoteListSnapshot === EMPTY_QUOTE_LIST_SNAPSHOT) return [];
    return loadQuoteList();
  }, [quoteListSnapshot]);

  const quoteListIds = useMemo(
    () => new Set(quoteList.map((entry) => entry.id)),
    [quoteList]
  );

  // Precompute dimensions per SKU id (Safari-safe, zero lookbehinds)
  const itemDimensionsMap = useMemo(() => {
    const map = new Map<string, string[]>();
    PRODUCT_CATEGORIES.forEach((cat) => {
      cat.products.forEach((product) => {
        map.set(product.id, extractItemDimensions(product));
      });
    });
    return map;
  }, []);

  // Numerically sorted unique lumber dimensions (3/8×6, 3/4×6, 1×2 ... 5/4×6 ... 8×8)
  const availableDimensions = useMemo(() => {
    const dims = new Set<string>();
    itemDimensionsMap.forEach((list) => {
      list.forEach((d) => dims.add(d));
    });
    return ["All", ...Array.from(dims).sort(compareDimensionsNumerically)];
  }, [itemDimensionsMap]);

  const totalSkuCount = useMemo(
    () => PRODUCT_CATEGORIES.reduce((sum, cat) => sum + cat.products.length, 0),
    []
  );

  // Real-time search, dimension, and grade filtering
  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const hasFilter =
      normalizedSearch.length > 0 ||
      activeDimFilter !== "All" ||
      activeGradeFilter !== "All";

    if (!hasFilter) return PRODUCT_CATEGORIES;

    return PRODUCT_CATEGORIES.map((cat) => ({
      ...cat,
      products: cat.products.filter((product) => {
        let matchDim = true;
        let matchGrade = true;
        let matchSearch = true;

        if (activeDimFilter !== "All") {
          const dims = itemDimensionsMap.get(product.id) ?? [];
          matchDim = dims.includes(activeDimFilter);
        }

        if (activeGradeFilter !== "All") {
          const gradeStr = `${product.name} ${product.spec} ${
            product.keywords ?? ""
          }`.toLowerCase();
          matchGrade = gradeStr.includes(activeGradeFilter.toLowerCase());

          if (activeGradeFilter === "STK") {
            matchGrade =
              matchGrade || gradeStr.includes("select tight knot");
          }
          if (activeGradeFilter === "Clear") {
            matchGrade = matchGrade || gradeStr.includes("clr");
          }
        }

        if (normalizedSearch.length > 0) {
          const haystack = `${cat.name} ${product.name} ${product.spec} ${
            product.sizes ?? ""
          } ${product.keywords ?? ""}`.toLowerCase();
          const tokens = normalizedSearch.split(/\s+/).filter(Boolean);
          matchSearch = tokens.every((token) => haystack.includes(token));
        }

        return matchDim && matchGrade && matchSearch;
      }),
    })).filter((cat) => cat.products.length > 0);
  }, [searchQuery, activeDimFilter, activeGradeFilter, itemDimensionsMap]);

  // Automatically fall back active nav pill to first visible category when filters hide current one
  const effectiveActiveCategory = useMemo(() => {
    const visibleIds = new Set([
      ...filteredProducts.map((cat) => cat.id),
      "yard-videos",
    ]);
    if (visibleIds.has(activeCategory)) {
      return activeCategory;
    }
    return filteredProducts[0]?.id ?? "yard-videos";
  }, [activeCategory, filteredProducts]);

  const matchingSkuCount = useMemo(
    () => filteredProducts.reduce((sum, cat) => sum + cat.products.length, 0),
    [filteredProducts]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    activeDimFilter !== "All" ||
    activeGradeFilter !== "All";

  // Observe visible sections — re-sync whenever filteredProducts updates
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveCategory(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: 0,
      }
    );

    const idsToObserve = [
      ...filteredProducts.map((cat) => cat.id),
      "yard-videos",
    ];
    idsToObserve.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [filteredProducts]);

  // Smooth scroll to hash anchor on initial page load (for Google Ads deep links)
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;

    const timer = setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) {
        const rect = el.getBoundingClientRect();
        const y = window.scrollY + rect.top - 196;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        setActiveCategory(hash);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, []);

  // Unified Escape handler & body scroll lock for Lightbox and Quote List Drawer
  useEffect(() => {
    if (!selectedPhoto && !isQuoteDrawerOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedPhoto) {
          setSelectedPhoto(null);
        } else if (isQuoteDrawerOpen) {
          setIsQuoteDrawerOpen(false);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedPhoto, isQuoteDrawerOpen]);

  const handleScrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const rect = el.getBoundingClientRect();
      const y = window.scrollY + rect.top - 196;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      setActiveCategory(id);
      window.history.replaceState(window.history.state, "", `#${id}`);
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setActiveDimFilter("All");
    setActiveGradeFilter("All");
  };

  const handleToggleQuoteList = (
    category: ProductCategory,
    product: ProductItem
  ) => {
    if (quoteListIds.has(product.id)) {
      removeQuoteListItem(product.id);
      return;
    }
    if (quoteList.length >= MAX_QUOTE_LIST_ITEMS) return;
    addQuoteListItem({
      id: product.id,
      name: product.name,
      category: category.shortName,
      spec: product.spec,
      ...(product.sizes ? { sizes: product.sizes } : {}),
    });
  };

  const isQuoteListFull = quoteList.length >= MAX_QUOTE_LIST_ITEMS;

  return (
    <div className="bg-offwhite">
      {/* Hero */}
      <section className="bg-forest-800 py-14 lg:py-20 relative overflow-hidden">
        <Image
          src="/images/yard/ICE.jpg"
          alt="Strapped bundle of heavy rough-sawn pecky Incense Cedar beams stocked at Indian Creek Exchange in Elgin, Oregon"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <p className="text-amber-300 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] mb-2">
            Mill-Direct Catalog &bull; Elgin, Oregon
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl lg:text-6xl font-bold text-white uppercase tracking-wide">
            Cedar &amp; Lumber Products
          </h1>
          <p className="mt-4 text-forest-100 text-lg md:text-xl max-w-3xl leading-relaxed">
            Western Red Cedar, Incense Cedar, Alaskan Yellow Cedar, California
            Redwood, Poplar, and specialty pine stocked at mill-direct pricing
            &mdash; from heavy rough-sawn timbers and fencing to precision-milled
            bevel lap siding and decking.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              href="/quote"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-6 py-3 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase text-sm transition-colors shadow-sm"
            >
              Request Material Quote
            </Link>
            <a
              href="#yard-videos"
              onClick={(e) => handleScrollToSection(e, "yard-videos")}
              className="border-2 border-white/60 hover:border-amber-300 text-white hover:text-amber-300 px-6 py-3 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase text-sm transition-colors"
            >
              Product Profile Previews ({PRODUCT_VIDEOS.length})
            </a>
            <a
              href="tel:+15418051190"
              className="text-white hover:text-amber-300 font-[family-name:var(--font-heading)] font-bold text-lg tracking-wide transition-colors ml-1"
            >
              Call (541) 805-1190
            </a>
          </div>
        </div>
      </section>

      {/* Sticky Quick-Nav + Real-Time Search, Filters & Docked Quote List Trigger */}
      <section
        aria-label="Product catalog navigation and filters"
        className="bg-forest-900/95 backdrop-blur-md border-b border-forest-800 py-3 sticky top-[96px] sm:top-[108px] z-30 shadow-md"
      >
        <div className="max-w-7xl mx-auto px-4 space-y-2.5">
          {/* Top Row: Category jump links + Docked Quote List button */}
          <div className="flex items-center justify-between gap-3">
            <ul className="flex flex-row overflow-x-auto pb-0.5 -mx-1 px-1 gap-1.5 sm:flex-wrap hide-scrollbar whitespace-nowrap min-w-0">
              {filteredProducts.map((cat) => (
                <li key={cat.id} className="shrink-0">
                  <a
                    href={`#${cat.id}`}
                    onClick={(e) => handleScrollToSection(e, cat.id)}
                    className={`block text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded transition-colors ${
                      effectiveActiveCategory === cat.id
                        ? "bg-amber-500 text-forest-900 shadow-sm"
                        : "text-forest-100 hover:text-white hover:bg-forest-800"
                    }`}
                  >
                    {cat.shortName}
                  </a>
                </li>
              ))}
              <li className="shrink-0">
                <a
                  href="#yard-videos"
                  onClick={(e) => handleScrollToSection(e, "yard-videos")}
                  className={`block text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded transition-colors ${
                    effectiveActiveCategory === "yard-videos"
                      ? "bg-amber-500 text-forest-900 shadow-sm"
                      : "text-amber-300 hover:text-forest-900 hover:bg-amber-400"
                  }`}
                >
                  Profile Previews
                </a>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => setIsQuoteDrawerOpen(true)}
              aria-label={`Open Project Quote List (${quoteList.length} selected)`}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                quoteList.length > 0
                  ? "bg-amber-500 hover:bg-amber-400 text-forest-900 shadow-sm"
                  : "bg-forest-800 hover:bg-forest-700 text-forest-100 border border-forest-600"
              }`}
            >
              <svg
                className="w-4 h-4 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
              <span className="hidden sm:inline">Quote List</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                  quoteList.length > 0
                    ? "bg-forest-900 text-amber-300"
                    : "bg-forest-700 text-forest-200"
                }`}
              >
                {quoteList.length}
              </span>
            </button>
          </div>

          {/* Second Row: Search + Size + Grade Filters */}
          <div className="flex flex-col md:flex-row gap-2.5 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <label htmlFor="productSearch" className="sr-only">
                Search lumber products by keyword
              </label>
              <svg
                className="w-4 h-4 text-forest-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
              <input
                id="productSearch"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search (e.g. lap siding, 4x4, AYC, decking, pecky, poplar)..."
                className="w-full bg-forest-800 text-white placeholder:text-forest-300 text-sm rounded-lg pl-9 pr-3 py-1.5 border border-forest-700 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="dimFilter"
                  className="text-xs uppercase font-bold text-forest-200 tracking-wider"
                >
                  Size:
                </label>
                <select
                  id="dimFilter"
                  value={activeDimFilter}
                  onChange={(e) => setActiveDimFilter(e.target.value)}
                  className="bg-forest-800 text-white text-sm border border-forest-700 rounded-lg py-1.5 pl-2.5 pr-7 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 cursor-pointer"
                >
                  {availableDimensions.map((dim) => (
                    <option key={dim} value={dim}>
                      {formatDimensionLabel(dim)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="gradeFilter"
                  className="text-xs uppercase font-bold text-forest-200 tracking-wider"
                >
                  Grade:
                </label>
                <select
                  id="gradeFilter"
                  value={activeGradeFilter}
                  onChange={(e) => setActiveGradeFilter(e.target.value)}
                  className="bg-forest-800 text-white text-sm border border-forest-700 rounded-lg py-1.5 pl-2.5 pr-7 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 cursor-pointer"
                >
                  {COMMON_GRADES.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-forest-200 font-medium">
                    {matchingSkuCount} / {totalSkuCount} shown
                  </span>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Product Sections */}
      {filteredProducts.map((category) => {
        const bannerImage = category.images[0];
        const sidebarImages = category.images.slice(1);
        const quoteProject = getQuoteProjectForCategory(category);

        return (
          <section
            key={category.id}
            id={category.id}
            className="py-14 md:py-20 border-b border-gray-200 scroll-mt-52 sm:scroll-mt-48"
          >
            <div className="max-w-7xl mx-auto px-4">
              {/* Section Banner */}
              {bannerImage && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedPhoto({
                      src: bannerImage.src,
                      alt: bannerImage.alt,
                      caption:
                        bannerImage.caption ||
                        `${category.name} — Indian Creek Exchange`,
                    })
                  }
                  aria-label={`Enlarge ${category.name} banner photo`}
                  className="relative w-full h-60 sm:h-80 rounded-2xl overflow-hidden shadow-lg mb-10 block text-left cursor-zoom-in group bg-forest-900"
                >
                  <Image
                    src={bannerImage.src}
                    alt={bannerImage.alt}
                    fill
                    sizes="(max-width: 1280px) 100vw, 1248px"
                    style={
                      bannerImage.objectPosition
                        ? { objectPosition: bannerImage.objectPosition }
                        : undefined
                    }
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-900/70 via-forest-900/15 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                    <div>
                      <span className="text-white font-[family-name:var(--font-heading)] text-xl sm:text-2xl font-bold uppercase tracking-wide drop-shadow block">
                        {category.name}
                      </span>
                      <span className="text-amber-300 text-xs sm:text-sm font-medium drop-shadow">
                        {category.tagline}
                      </span>
                    </div>
                    <span className="text-white/90 text-xs font-bold uppercase tracking-widest bg-forest-900/75 px-3 py-1.5 rounded-full shrink-0">
                      Click to enlarge
                    </span>
                  </div>
                </button>
              )}

              <div className="grid lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_390px] gap-10 lg:gap-12 items-start">
                {/* Left column — product list */}
                <div>
                  <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-3">
                    {category.name}
                  </h2>
                  <p className="text-gray-700 leading-relaxed text-base sm:text-lg mb-7 max-w-3xl">
                    {category.description}
                  </p>

                  {/* Millwork Profile Reference Card inside #siding */}
                  {category.id === "siding" && (
                    <div className="mb-8 bg-white rounded-2xl border border-forest-200 shadow-sm overflow-hidden">
                      <div className="px-5 py-4 bg-forest-50 border-b border-forest-100 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
                            Millwork Profile Reference Card
                          </p>
                          <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase tracking-wide">
                            Compare Cedar Lap Siding, Board &amp; Batten,
                            Shiplap &amp; T&amp;G Profiles
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedPhoto({
                                src: "/images/diagrams/siding-profiles-guide.webp",
                                alt: "Cedar siding and millwork profile comparison diagram showing bevel lap siding, board-and-batten, shiplap, WP4, WP11, and eased-edge decking",
                                caption:
                                  "Millwork Profile Reference Guide — Bevel Lap Siding, Board & Batten, Shiplap, WP4, WP11 & Decking",
                              })
                            }
                            className="text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white transition-colors cursor-pointer"
                          >
                            Zoom Full Guide
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setShowProfileDetails((prev) => !prev)
                            }
                            aria-expanded={showProfileDetails}
                            className="text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg border border-forest-300 text-forest-800 hover:bg-forest-100 transition-colors cursor-pointer"
                          >
                            {showProfileDetails ? "Hide Notes" : "Show Notes"}
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPhoto({
                            src: "/images/diagrams/siding-profiles-guide.webp",
                            alt: "Cedar siding and millwork profile comparison diagram showing bevel lap siding, board-and-batten, shiplap, WP4, WP11, and eased-edge decking",
                            caption:
                              "Millwork Profile Reference Guide — Bevel Lap Siding, Board & Batten, Shiplap, WP4, WP11 & Decking",
                          })
                        }
                        aria-label="Enlarge Siding Profiles Reference Guide diagram"
                        className="block w-full bg-offwhite cursor-zoom-in group"
                      >
                        <Image
                          src="/images/diagrams/siding-profiles-guide.webp"
                          alt="Cedar siding and millwork profile comparison diagram showing bevel lap siding, board-and-batten, shiplap, WP4, WP11, and eased-edge decking"
                          width={1600}
                          height={900}
                          sizes="(max-width: 1024px) 100vw, 66vw"
                          className="w-full h-auto block group-hover:scale-[1.01] transition-transform duration-300"
                        />
                      </button>

                      {showProfileDetails && (
                        <div className="p-5 grid sm:grid-cols-2 gap-3.5 bg-white border-t border-gray-100">
                          {SIDING_PROFILES_LEGEND.map((prof) => (
                            <div
                              key={prof.name}
                              className="rounded-lg bg-offwhite p-3.5 border border-gray-100"
                            >
                              <p className="font-bold text-sm text-forest-900">
                                {prof.name}
                              </p>
                              <p className="text-xs text-gray-700 mt-1 leading-relaxed">
                                {prof.note}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* SKU Cards */}
                  <div className="space-y-3">
                    {category.products.map((product) => {
                      const inList = quoteListIds.has(product.id);
                      const isDisabled = !inList && isQuoteListFull;
                      const thumbObjectPosition = product.image?.includes(
                        "bluestain-pine-2.jpg"
                      )
                        ? "50% 82%"
                        : undefined;

                      return (
                        <div
                          key={product.id}
                          className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-forest-200 transition-all group"
                        >
                          <div className="flex items-start gap-3.5 sm:gap-4">
                            {product.image && (
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedPhoto({
                                    src: product.image!,
                                    alt: product.imageAlt || product.name,
                                    caption: `${product.name} — ${product.spec}`,
                                  })
                                }
                                aria-label={`Enlarge photo of ${product.name}`}
                                className="relative w-16 h-12 shrink-0 rounded-lg overflow-hidden border border-gray-200 hover:border-forest-500 bg-forest-900 cursor-zoom-in group/thumb shadow-xs mt-0.5"
                              >
                                <Image
                                  src={product.image}
                                  alt={product.imageAlt || product.name}
                                  fill
                                  sizes="64px"
                                  style={
                                    thumbObjectPosition
                                      ? { objectPosition: thumbObjectPosition }
                                      : undefined
                                  }
                                  className="object-cover group-hover/thumb:scale-110 transition-transform duration-300"
                                />
                              </button>
                            )}

                            <div className="flex-1 min-w-0">
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                                <div className="min-w-0">
                                  <h3 className="font-bold text-charcoal text-base md:text-lg leading-snug group-hover:text-forest-700 transition-colors">
                                    {product.name}
                                  </h3>
                                  <p className="text-gray-600 text-sm leading-relaxed mt-1">
                                    {product.spec}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  disabled={isDisabled}
                                  onClick={() =>
                                    handleToggleQuoteList(category, product)
                                  }
                                  title={
                                    isDisabled
                                      ? `Quote List limit reached (${MAX_QUOTE_LIST_ITEMS} items max)`
                                      : inList
                                      ? `Remove ${product.name} from Quote List`
                                      : `Add ${product.name} to Quote List`
                                  }
                                  className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors self-start ${
                                    inList
                                      ? "bg-forest-700 hover:bg-forest-800 text-white cursor-pointer"
                                      : isDisabled
                                      ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                                      : "bg-offwhite hover:bg-amber-500 text-forest-800 hover:text-forest-900 border border-forest-200 hover:border-amber-500 cursor-pointer"
                                  }`}
                                >
                                  {inList ? (
                                    <>
                                      <span aria-hidden="true">&#10003;</span>
                                      <span>In List</span>
                                    </>
                                  ) : isDisabled ? (
                                    <span>List Full</span>
                                  ) : (
                                    <>
                                      <span aria-hidden="true">+</span>
                                      <span>Add to List</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Section Actions */}
                  <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3">
                    <Link
                      href={`/quote?project=${encodeURIComponent(quoteProject)}`}
                      className="inline-block bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider transition-all shadow-sm hover:shadow-md w-full sm:w-auto text-center"
                    >
                      Get a Quote for {category.shortName}
                    </Link>
                    {category.id === "decking" && (
                      <Link
                        href="/estimators?tab=deck"
                        className="inline-block border-2 border-forest-700 text-forest-800 hover:bg-forest-700 hover:text-white px-6 py-3 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider transition-colors w-full sm:w-auto text-center"
                      >
                        Calculate Deck Boards
                      </Link>
                    )}
                    {category.id === "fencing" && (
                      <Link
                        href="/estimators?tab=fence"
                        className="inline-block border-2 border-forest-700 text-forest-800 hover:bg-forest-700 hover:text-white px-6 py-3 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider transition-colors w-full sm:w-auto text-center"
                      >
                        Calculate Fence Materials
                      </Link>
                    )}
                    {category.id === "siding" && (
                      <Link
                        href="/estimators?tab=siding"
                        className="inline-block border-2 border-forest-700 text-forest-800 hover:bg-forest-700 hover:text-white px-6 py-3 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider transition-colors w-full sm:w-auto text-center"
                      >
                        Calculate Siding Square Footage
                      </Link>
                    )}
                  </div>
                </div>

                {/* Right column — sticky compact thumbnail gallery (never traps thumbnails off-screen) */}
                {sidebarImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 lg:sticky lg:top-56 lg:max-h-[calc(100vh-14rem)] lg:overflow-y-auto lg:pr-1">
                    {sidebarImages.map((photo, idx) => (
                      <button
                        key={photo.src}
                        type="button"
                        onClick={() =>
                          setSelectedPhoto({
                            src: photo.src,
                            alt: photo.alt,
                            caption: photo.caption || photo.alt,
                          })
                        }
                        aria-label={`Enlarge photo: ${photo.alt}`}
                        className={`relative w-full rounded-xl overflow-hidden shadow-md border border-gray-200 cursor-zoom-in group bg-forest-900 ${
                          idx === 0
                            ? "col-span-2 sm:col-span-3 lg:col-span-2 h-48 sm:h-52"
                            : "h-28 sm:h-32"
                        }`}
                      >
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          sizes={
                            idx === 0
                              ? "(max-width: 1024px) 100vw, 390px"
                              : "(max-width: 1024px) 50vw, 190px"
                          }
                          style={
                            photo.objectPosition
                              ? { objectPosition: photo.objectPosition }
                              : undefined
                          }
                          className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                        {photo.caption && (
                          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-900/90 via-forest-900/55 to-transparent px-2.5 py-2 text-[11px] font-medium text-white text-left leading-tight line-clamp-2">
                            {photo.caption}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* Empty Filter State */}
      {filteredProducts.length === 0 && (
        <section className="py-24 text-center">
          <div className="max-w-md mx-auto px-4">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal mb-3 uppercase">
              No Matching Products Found
            </h2>
            <p className="text-gray-600 mb-6">
              Try adjusting your search or filter selections, or call us at{" "}
              <a
                href="tel:+15418051190"
                className="font-bold text-forest-700 hover:underline"
              >
                (541) 805-1190
              </a>{" "}
              for special orders.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="bg-forest-700 hover:bg-forest-800 text-white px-6 py-2.5 rounded-lg font-bold text-sm tracking-wider uppercase transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        </section>
      )}

      {/* AI Cedar Project Visualizer Banner */}
      <section className="bg-forest-800 py-10 border-t border-forest-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 bg-forest-900/60 border border-forest-600/80 rounded-2xl p-6 sm:p-8 shadow-md">
            <div className="max-w-2xl">
              <p className="text-amber-300 text-xs font-bold uppercase tracking-[0.2em] mb-1.5">
                Interactive Visualization Tool
              </p>
              <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-white uppercase tracking-wide">
                Not Sure Which Cedar Profile Fits Best?
              </h2>
              <p className="text-forest-100 text-sm sm:text-base mt-2 leading-relaxed">
                Upload a photo of your house, cabin, porch, or backyard to
                preview Western Red Cedar bevel siding, vertical board-and-batten,
                decking, or privacy fencing before requesting your quote.
              </p>
            </div>
            <Link
              href="/visualizer"
              className="shrink-0 bg-amber-500 hover:bg-amber-400 text-forest-900 px-7 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider text-center transition-colors shadow-sm"
            >
              Preview Cedar on Your Own Home or Yard &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Product Profile & Dimension Previews */}
      <section
        id="yard-videos"
        className="py-16 md:py-24 bg-white border-t border-gray-200 scroll-mt-52 sm:scroll-mt-48"
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-3xl mb-10">
            <p className="text-amber-700 font-bold text-xs uppercase tracking-[0.2em] mb-2">
              360&deg; Visual Guides
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-3">
              Product Profile &amp; Dimension Previews
            </h2>
            <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
              Quick 360&deg; visual guides to our core cedar dimensions, lap
              profiles, and timber sizes. Tap any card to preview.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCT_VIDEOS.map((vid) => {
              const isPlaying = activeVideoUrl === vid.video;
              const quoteProject = getQuoteProjectForVideoCategory(vid.category);

              return (
                <article
                  key={vid.video}
                  className="bg-offwhite rounded-xl overflow-hidden shadow-sm border border-gray-200 flex flex-col"
                >
                  <div className="relative aspect-[464/688] bg-forest-900 overflow-hidden">
                    {isPlaying ? (
                      <video
                        src={vid.video}
                        poster={vid.poster}
                        controls
                        autoPlay
                        muted
                        playsInline
                        preload="auto"
                        aria-label={vid.title}
                        className="w-full h-full object-cover bg-black"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveVideoUrl(vid.video)}
                        aria-label={`Play product profile preview: ${vid.title}`}
                        className="relative w-full h-full block group cursor-pointer text-left"
                      >
                        <Image
                          src={vid.poster}
                          alt={`${vid.title} profile preview`}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/15 to-transparent" />
                        <span className="absolute top-3 left-3 bg-forest-900/85 text-amber-300 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                          {vid.category}
                        </span>
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="w-14 h-14 rounded-full bg-amber-500 group-hover:bg-amber-400 text-forest-900 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                            <svg
                              className="w-6 h-6 ml-0.5"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </span>
                        </span>
                        <span className="absolute bottom-3 left-3 right-3 text-white text-xs font-semibold uppercase tracking-wider">
                          Tap to Preview
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-grow">
                    <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-charcoal uppercase leading-snug">
                      {vid.title}
                    </h3>
                    <p className="text-gray-600 text-xs leading-relaxed mt-1.5 flex-grow">
                      {vid.description}
                    </p>
                    <Link
                      href={`/quote?project=${encodeURIComponent(quoteProject)}`}
                      className="mt-4 block w-full text-center bg-amber-500 hover:bg-amber-400 text-forest-900 py-2.5 px-3 rounded-lg font-[family-name:var(--font-heading)] font-bold text-xs uppercase tracking-wider transition-colors"
                    >
                      Request Quote for This Stock
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 bg-forest-700 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0) 70%)",
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-white uppercase tracking-wide mb-5">
            Don&apos;t See What You Need?
          </h2>
          <p className="text-forest-100 text-lg mb-8 leading-relaxed">
            Most of what you see here is on site at{" "}
            <strong className="text-white">810 Inkwood St, Elgin, OR</strong>{" "}
            and ready to load. Anything we don&apos;t have in the yard, we can
            special-order &mdash; usually on the next mill truck. Call{" "}
            <a
              href="tel:+15418051190"
              className="text-amber-300 font-bold hover:underline"
            >
              (541) 805-1190
            </a>{" "}
            or request a quote online.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/quote"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-all shadow-md hover:shadow-lg block w-full sm:w-auto text-center"
            >
              Request a Custom Quote
            </Link>
            <Link
              href="/resources"
              className="bg-forest-800 hover:bg-forest-900 border-2 border-forest-500 text-white px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors block w-full sm:w-auto text-center"
            >
              Product Guides &amp; Specs
            </Link>
          </div>
        </div>
      </section>

      {/* Multi-SKU Project Quote List Slide-Over Drawer (z-50) */}
      {isQuoteDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project Quote List"
          className="fixed inset-0 z-50 flex justify-end bg-forest-900/70 backdrop-blur-xs"
          onClick={() => setIsQuoteDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="bg-forest-900 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold uppercase tracking-wide">
                  Project Quote List
                </h2>
                <p className="text-xs text-forest-200 mt-0.5">
                  {quoteList.length} / {MAX_QUOTE_LIST_ITEMS} items selected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsQuoteDrawerOpen(false)}
                aria-label="Close Project Quote List"
                className="p-2 rounded-lg text-forest-200 hover:text-white hover:bg-forest-800 transition-colors cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-5">
              {quoteList.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <div className="w-12 h-12 rounded-full bg-forest-50 text-forest-700 mx-auto mb-3 flex items-center justify-center">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </div>
                  <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-charcoal uppercase">
                    Your Quote List Is Empty
                  </h3>
                  <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                    Click{" "}
                    <strong className="text-forest-800">+ Add to List</strong>{" "}
                    on any cedar, decking, fencing, siding, or timber item to
                    build a multi-item quote request for our Elgin yard.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {quoteList.map((entry) => (
                    <QuoteListDrawerRow
                      key={entry.id}
                      item={entry}
                      onRemove={(id) => removeQuoteListItem(id)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            {quoteList.length > 0 && (
              <div className="border-t border-gray-200 p-5 bg-white space-y-2.5 shrink-0">
                <Link
                  href="/quote?from=quote-list"
                  onClick={() => setIsQuoteDrawerOpen(false)}
                  className="block w-full text-center bg-amber-500 hover:bg-amber-400 text-forest-900 py-3 px-4 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider transition-colors shadow-sm"
                >
                  Send List to Quote Form
                </Link>
                <Link
                  href="/specialty-orders?from=quote-list"
                  onClick={() => setIsQuoteDrawerOpen(false)}
                  className="block w-full text-center border-2 border-forest-700 text-forest-800 hover:bg-forest-700 hover:text-white py-2.5 px-4 rounded-lg font-[family-name:var(--font-heading)] font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Send to Contractor Bulk Order
                </Link>
                <div className="pt-1 flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    Questions? Call{" "}
                    <a
                      href="tel:+15418051190"
                      className="font-bold text-forest-700 hover:underline"
                    >
                      (541) 805-1190
                    </a>
                  </span>
                  <button
                    type="button"
                    onClick={() => clearQuoteList()}
                    className="text-red-600 hover:text-red-700 font-semibold underline underline-offset-2 cursor-pointer"
                  >
                    Clear List
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Accessible Image Lightbox */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product photo"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-forest-900/95 backdrop-blur-sm p-4 lg:p-10 cursor-zoom-out"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 bg-black/60 hover:bg-black/85 text-white rounded-full p-2.5 transition-colors z-10 cursor-pointer"
            onClick={() => setSelectedPhoto(null)}
            aria-label="Close enlarged photo"
          >
            <svg
              className="w-7 h-7"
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

          <div
            className="relative w-full max-w-6xl h-[75vh] sm:h-[82vh] rounded-xl overflow-hidden shadow-2xl bg-black cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={selectedPhoto.src}
              alt={selectedPhoto.alt}
              fill
              sizes="95vw"
              className="object-contain"
              priority
            />
          </div>

          {selectedPhoto.caption && (
            <p className="mt-4 text-sm text-forest-100 text-center max-w-3xl px-4">
              {selectedPhoto.caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
