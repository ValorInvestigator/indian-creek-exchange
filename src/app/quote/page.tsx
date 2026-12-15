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
  clearEstimatorDraft,
  clearQuoteList,
  fireLeadConversion,
  formatQuoteListSummary,
  getStoredAttribution,
  loadEstimatorDraft,
  loadQuoteList,
  persistAttributionFromUrl,
  QUOTE_LIST_EVENT,
  TRACKED_PHONE_NUMBER,
  type QuoteListItem,
} from "@/lib/conversions";
import TurnstileWidget, {
  isTurnstileClientEnabled,
} from "@/components/ui/TurnstileWidget";
import DeliveryPlannerCard from "@/components/ui/DeliveryPlannerCard";

const PROJECT_TYPES = [
  "Cedar Fencing",
  "Cedar Decking",
  "Siding & Paneling",
  "Specialty & Beams",
  "Cabin Package",
  "Custom Milling",
  "Other",
] as const;

type ProjectTypeOption = (typeof PROJECT_TYPES)[number];

interface QuotePrefill {
  projectType: string;
  delivery: string;
  description: string;
  fromEstimator: boolean;
  estimatorTitle: string;
  fromQuoteList: boolean;
  quoteListCount: number;
  savedQuoteListCount: number;
}

const EMPTY_PREFILL: QuotePrefill = {
  projectType: "",
  delivery: "",
  description: "",
  fromEstimator: false,
  estimatorTitle: "",
  fromQuoteList: false,
  quoteListCount: 0,
  savedQuoteListCount: 0,
};

const MAX_DESCRIPTION_LENGTH = 4000;
const URL_CHANGE_EVENT = "icx-quote-url-change";

function mapProjectParam(raw: string | null): {
  projectType: ProjectTypeOption | "";
  specificProductNote: string;
} {
  if (!raw) return { projectType: "", specificProductNote: "" };
  const trimmed = raw.trim();
  if (!trimmed) return { projectType: "", specificProductNote: "" };

  const exactMatch = PROJECT_TYPES.find(
    (option) => option.toLowerCase() === trimmed.toLowerCase()
  );
  if (exactMatch) {
    return { projectType: exactMatch, specificProductNote: "" };
  }

  const lower = trimmed.toLowerCase();
  const genericAliases = new Set([
    "fencing",
    "fence",
    "decking",
    "deck",
    "siding",
    "cedar siding",
    "paneling",
    "siding & paneling",
    "beams",
    "beams & structural",
    "specialty & beams",
    "lumber",
    "structural",
    "cabin",
    "custom",
    "milling",
    "specialty",
    "other",
  ]);
  const isSpecificItem = !genericAliases.has(lower);
  const specificProductNote = isSpecificItem
    ? `Interested in: ${trimmed}\n\n`
    : "";

  if (
    lower.includes("fenc") ||
    lower.includes("picket") ||
    lower.includes("stave") ||
    lower.includes("rail") ||
    lower.includes("trellis") ||
    lower.includes("grassboard")
  ) {
    return { projectType: "Cedar Fencing", specificProductNote };
  }
  if (lower.includes("deck") || lower.includes("redwood")) {
    return { projectType: "Cedar Decking", specificProductNote };
  }
  if (
    lower.includes("siding") ||
    lower.includes("panel") ||
    lower.includes("wp4") ||
    lower.includes("wp11") ||
    lower.includes("wp18") ||
    lower.includes("bevel") ||
    lower.includes("shiplap") ||
    lower.includes("batten") ||
    lower.includes("pattern") ||
    lower.includes("ceiling") ||
    lower.includes("moulding") ||
    lower.includes("soffit") ||
    lower.includes("blue stain") ||
    lower.includes("bluestain") ||
    lower.includes("ponderosa") ||
    lower.includes("poplar") ||
    lower.includes("tongue & groove") ||
    lower.includes("t&g") ||
    lower.includes("circle-sawn") ||
    lower.includes("circle sawn")
  ) {
    return { projectType: "Siding & Paneling", specificProductNote };
  }
  if (
    lower.includes("beam") ||
    lower.includes("timber") ||
    lower.includes("structur") ||
    lower.includes("lumber") ||
    lower.includes("dimensional") ||
    lower.includes("post") ||
    lower.includes("board") ||
    lower.includes("slab") ||
    lower.includes("live-edge") ||
    lower.includes("live edge") ||
    lower.includes("planter") ||
    lower.includes("eco wood") ||
    lower.includes("specialty") ||
    /\b[1-8]x\d+/.test(lower) ||
    /\b5\/4x\d+/.test(lower) ||
    /\b3\/8x\d+/.test(lower)
  ) {
    return { projectType: "Specialty & Beams", specificProductNote };
  }
  if (lower.includes("cabin") || lower.includes("package")) {
    return { projectType: "Cabin Package", specificProductNote };
  }
  if (
    lower.includes("mill") ||
    lower.includes("custom") ||
    lower.includes("pine")
  ) {
    return { projectType: "Custom Milling", specificProductNote };
  }

  return { projectType: "Other", specificProductNote };
}

function inferProjectTypeFromQuoteList(
  items: QuoteListItem[]
): ProjectTypeOption | "" {
  for (const item of items) {
    const mapped =
      mapProjectParam(item.category).projectType ||
      mapProjectParam(item.name).projectType;
    if (mapped && mapped !== "Other") {
      return mapped;
    }
  }
  return items.length > 0 ? "Specialty & Beams" : "";
}

function subscribeQuotePrefill(callback: () => void): () => void {
  window.addEventListener("popstate", callback);
  window.addEventListener(URL_CHANGE_EVENT, callback);
  window.addEventListener(QUOTE_LIST_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(URL_CHANGE_EVENT, callback);
    window.removeEventListener(QUOTE_LIST_EVENT, callback);
  };
}

function getClientPrefillJson(): string {
  const params = new URLSearchParams(window.location.search);
  const projectParam = params.get("project");
  const deliveryParam = params.get("delivery")?.trim().slice(0, 200) ?? "";
  const fromParam = params.get("from");

  const draft = loadEstimatorDraft();
  const quoteList = loadQuoteList();
  const shouldImportEstimator = fromParam === "estimator" && Boolean(draft);
  const shouldImportQuoteList =
    fromParam === "quote-list" && quoteList.length > 0;

  // Cleanly merge Estimator BOM and Project Quote List when both are present
  if (shouldImportQuoteList || shouldImportEstimator) {
    const sections: string[] = [];
    const includeEstimator = Boolean(draft);
    const includeQuoteList = shouldImportQuoteList;

    if (includeEstimator && draft) {
      sections.push(draft.summary.trim());
    }
    if (includeQuoteList) {
      const formattedList = formatQuoteListSummary(quoteList);
      if (formattedList) {
        sections.push(formattedList);
      }
    }

    const mappedType =
      mapProjectParam(projectParam).projectType ||
      (includeEstimator && draft
        ? mapProjectParam(draft.projectType).projectType
        : "") ||
      (includeQuoteList ? inferProjectTypeFromQuoteList(quoteList) : "") ||
      "Other";

    const payload: QuotePrefill = {
      projectType: mappedType,
      delivery: deliveryParam,
      description: sections.join("\n\n---\n\n").slice(0, MAX_DESCRIPTION_LENGTH),
      fromEstimator: includeEstimator && Boolean(draft),
      estimatorTitle: includeEstimator && draft ? draft.title : "",
      fromQuoteList: includeQuoteList,
      quoteListCount: includeQuoteList ? quoteList.length : 0,
      savedQuoteListCount: quoteList.length,
    };
    return JSON.stringify(payload);
  }

  const mapped = mapProjectParam(projectParam);
  if (
    !mapped.projectType &&
    !deliveryParam &&
    !mapped.specificProductNote &&
    quoteList.length === 0
  ) {
    return "";
  }

  const payload: QuotePrefill = {
    projectType: mapped.projectType,
    delivery: deliveryParam,
    description: mapped.specificProductNote.slice(0, MAX_DESCRIPTION_LENGTH),
    fromEstimator: false,
    estimatorTitle: "",
    fromQuoteList: false,
    quoteListCount: 0,
    savedQuoteListCount: quoteList.length,
  };
  return JSON.stringify(payload);
}

function getServerPrefillJson(): string {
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

export default function QuotePage() {
  const prefillJson = useSyncExternalStore(
    subscribeQuotePrefill,
    getClientPrefillJson,
    getServerPrefillJson
  );

  const prefill = useMemo<QuotePrefill>(() => {
    if (!prefillJson) return EMPTY_PREFILL;
    try {
      return JSON.parse(prefillJson) as QuotePrefill;
    } catch {
      return EMPTY_PREFILL;
    }
  }, [prefillJson]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [projectTypeOverride, setProjectTypeOverride] = useState<string | null>(
    null
  );
  const [deliveryOverride, setDeliveryOverride] = useState<string | null>(null);
  const [descriptionOverride, setDescriptionOverride] = useState<string | null>(
    null
  );
  // Inert honeypot state (no browser autofill semantics)
  const [hpConfirm, setHpConfirm] = useState("");
  const [dismissedEstimatorBadge, setDismissedEstimatorBadge] = useState(false);
  const [dismissedQuoteListBadge, setDismissedQuoteListBadge] = useState(false);
  const [manualQuoteListImportedCount, setManualQuoteListImportedCount] =
    useState(0);

  // Cloudflare Turnstile state
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Persist UTM parameters and gclid on direct landing (sessionStorage only)
  useEffect(() => {
    persistAttributionFromUrl();
  }, []);

  const handleTurnstileToken = useCallback((token: string | null) => {
    setTurnstileToken(token);
  }, []);

  const turnstileRequired = isTurnstileClientEnabled();

  const projectType = projectTypeOverride ?? prefill.projectType;
  const delivery = deliveryOverride ?? prefill.delivery;
  const description = descriptionOverride ?? prefill.description;
  const showEstimatorBadge = prefill.fromEstimator && !dismissedEstimatorBadge;
  const importedQuoteListCount =
    manualQuoteListImportedCount > 0
      ? manualQuoteListImportedCount
      : prefill.fromQuoteList
        ? prefill.quoteListCount
        : 0;
  const showQuoteListBadge =
    importedQuoteListCount > 0 && !dismissedQuoteListBadge;
  const showOptionalQuoteListAppend =
    !showQuoteListBadge &&
    prefill.savedQuoteListCount > 0 &&
    !dismissedQuoteListBadge;

  function handleClearEstimatorPrefill() {
    clearEstimatorDraft();
    setDismissedEstimatorBadge(true);
    if (prefill.fromQuoteList) {
      const remainingList = formatQuoteListSummary(loadQuoteList());
      setDescriptionOverride(remainingList.slice(0, MAX_DESCRIPTION_LENGTH));
    } else {
      setDescriptionOverride("");
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(URL_CHANGE_EVENT));
    }
  }

  function handleClearQuoteListImport() {
    clearQuoteList();
    setDismissedQuoteListBadge(true);
    setManualQuoteListImportedCount(0);
    const existingDraft = loadEstimatorDraft();
    if (prefill.fromEstimator && existingDraft && !dismissedEstimatorBadge) {
      setDescriptionOverride(
        existingDraft.summary.slice(0, MAX_DESCRIPTION_LENGTH)
      );
    } else if (prefill.fromQuoteList) {
      setDescriptionOverride("");
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(URL_CHANGE_EVENT));
    }
  }

  function handleMergeSavedQuoteList() {
    const items = loadQuoteList();
    if (items.length === 0) return;
    const summary = formatQuoteListSummary(items);
    const currentText = description.trim();
    const merged = currentText
      ? `${currentText}\n\n---\n\n${summary}`
      : summary;
    setDescriptionOverride(merged.slice(0, MAX_DESCRIPTION_LENGTH));
    if (!projectType) {
      const inferred = inferProjectTypeFromQuoteList(items);
      if (inferred) setProjectTypeOverride(inferred);
    }
    setManualQuoteListImportedCount(items.length);
    setDismissedQuoteListBadge(false);
  }

  function handleResetForm() {
    setName("");
    setPhone("");
    setEmail("");
    setProjectTypeOverride("");
    setDeliveryOverride("");
    setDescriptionOverride("");
    setHpConfirm("");
    setDismissedEstimatorBadge(true);
    setDismissedQuoteListBadge(true);
    setManualQuoteListImportedCount(0);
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
        "Please complete the quick security verification check below before sending your quote request."
      );
      return;
    }

    setSending(true);

    const attribution = getStoredAttribution();
    const requestBody = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      projectType,
      description: description.trim(),
      delivery: delivery.trim(),
      ice_hp_confirm: hpConfirm,
      ...(turnstileToken ? { turnstileToken } : {}),
      ...attribution,
    };

    try {
      const res = await fetch("/api/quote", {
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
            { leadType: "quote" }
          );
        }
        clearEstimatorDraft();
        clearQuoteList();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event(URL_CHANGE_EVENT));
        }
        setSubmitted(true);
      } else {
        setError(
          payload?.error ||
            `Something went wrong sending your request. Please call us at ${TRACKED_PHONE_NUMBER}.`
        );
        // Reset single-use Turnstile token on server rejection so retry succeeds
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

      {/* Hero Header */}
      <section className="bg-forest-900 py-14 md:py-20 relative overflow-hidden">
        <Image
          src="/images/yard/ICE-2.jpg"
          alt="Cedar lumber bundles ready for pickup and delivery at Indian Creek Exchange in Elgin, Oregon"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-forest-900/70 to-forest-900/90"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4">
          <p className="text-amber-400 font-bold text-xs sm:text-sm uppercase tracking-[3px] mb-3">
            Mill-Direct Cedar Pricing &bull; Elgin, OR
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl lg:text-6xl font-bold text-white uppercase tracking-wide">
            Request a Quote
          </h1>
          <p className="mt-4 text-forest-100 text-lg md:text-xl max-w-2xl leading-relaxed">
            Tell us what you&apos;re building and we&apos;ll send back a
            no-obligation lumber quote &mdash; typically within 24 hours.
            Pickup at our Elgin yard or delivery across Eastern Oregon &amp;
            Tri-Cities.
          </p>
        </div>
      </section>

      {/* Form + Yard Info Sidebar */}
      <section className="py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-12 gap-8 items-start">
          {/* Main Form Column */}
          <div className="lg:col-span-8">
            {submitted ? (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 sm:p-12 text-center">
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
                <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-3">
                  Quote Request Sent
                </h2>
                <p className="text-gray-600 text-base sm:text-lg leading-relaxed max-w-xl mx-auto mb-8">
                  Thanks! Our Elgin yard team has your project details and will
                  get back to you within 24 hours with mill-direct pricing and
                  current availability.
                </p>
                <div className="bg-forest-50 rounded-xl p-6 border border-forest-200 max-w-md mx-auto">
                  <p className="text-sm text-forest-900">
                    Need an immediate answer or want to talk through board
                    lengths right now?
                  </p>
                  <p className="mt-2">
                    <a
                      href="tel:+15418051190"
                      className="inline-block font-bold text-forest-800 text-xl hover:text-amber-700 transition-colors"
                    >
                      {TRACKED_PHONE_NUMBER}
                    </a>
                  </p>
                </div>
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="text-sm font-bold uppercase tracking-wider text-forest-800 hover:text-amber-700 transition-colors cursor-pointer"
                  >
                    Submit Another Quote
                  </button>
                  <span
                    className="hidden sm:inline text-gray-300"
                    aria-hidden="true"
                  >
                    |
                  </span>
                  <Link
                    href="/estimators"
                    className="text-sm font-bold uppercase tracking-wider text-gray-600 hover:text-forest-800 transition-colors"
                  >
                    Open Material Estimators
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 sm:p-10">
                <div className="mb-7 pb-5 border-b border-gray-100">
                  <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
                    Project Details
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Fields marked with{" "}
                    <span className="text-red-600 font-bold">*</span> are
                    required.
                  </p>
                </div>

                {/* Estimator Draft Import Banner */}
                {showEstimatorBadge && (
                  <div className="mb-4 bg-forest-50 border border-forest-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-forest-700 shrink-0 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <div className="text-sm text-forest-900">
                        <p className="font-bold">
                          Materials pre-filled from your estimator &mdash; edit
                          or add notes below
                        </p>
                        {prefill.estimatorTitle && (
                          <p className="text-xs text-forest-700 mt-0.5">
                            {prefill.estimatorTitle}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearEstimatorPrefill}
                      className="text-xs font-bold uppercase tracking-wider text-forest-800 hover:text-amber-700 underline self-start sm:self-center shrink-0 cursor-pointer"
                    >
                      Clear estimate
                    </button>
                  </div>
                )}

                {/* Project Quote List Import Banner */}
                {showQuoteListBadge && (
                  <div className="mb-6 bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                        />
                      </svg>
                      <div className="text-sm text-amber-950">
                        <p className="font-bold">
                          Imported {importedQuoteListCount}{" "}
                          {importedQuoteListCount === 1 ? "item" : "items"} from
                          your Project Quote List
                        </p>
                        <p className="text-xs text-amber-900 mt-0.5">
                          Review quantities or add board lengths in the material
                          list box below.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearQuoteListImport}
                      className="text-xs font-bold uppercase tracking-wider text-amber-900 hover:text-forest-900 underline self-start sm:self-center shrink-0 cursor-pointer"
                    >
                      Remove list
                    </button>
                  </div>
                )}

                {/* Optional non-clobbering append prompt when user has saved Quote List items */}
                {showOptionalQuoteListAppend && (
                  <div className="mb-6 bg-wood-50 border border-wood-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-sm text-charcoal">
                      You have{" "}
                      <strong>
                        {prefill.savedQuoteListCount}{" "}
                        {prefill.savedQuoteListCount === 1
                          ? "product"
                          : "products"}
                      </strong>{" "}
                      saved in your Project Quote List.
                    </p>
                    <button
                      type="button"
                      onClick={handleMergeSavedQuoteList}
                      className="text-xs font-bold uppercase tracking-wider bg-forest-700 hover:bg-forest-800 text-white px-3.5 py-2 rounded-lg transition-colors self-start sm:self-center shrink-0 cursor-pointer"
                    >
                      Add to Material List
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate={false}>
                  {/* Inert honeypot field outside space-y-6 to avoid stray vertical margin and autofill false positives */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="quote-ice-hp-confirm">
                      Leave this field blank
                    </label>
                    <input
                      type="text"
                      id="quote-ice-hp-confirm"
                      name="ice_hp_confirm"
                      value={hpConfirm}
                      onChange={(e) => setHpConfirm(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="space-y-6">
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Full Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        maxLength={100}
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jane Smith"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>

                    {/* Phone & Email */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="phone"
                          className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                        >
                          Phone Number <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="tel"
                          id="phone"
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
                          htmlFor="email"
                          className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                        >
                          Email Address{" "}
                          <span className="font-normal normal-case tracking-normal text-gray-500">
                            (optional, for written quote)
                          </span>
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          maxLength={254}
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="jane@example.com"
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Project Type */}
                    <div>
                      <label
                        htmlFor="projectType"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        What are you building?{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <select
                          id="projectType"
                          name="projectType"
                          required
                          value={projectType}
                          onChange={(e) =>
                            setProjectTypeOverride(e.target.value)
                          }
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors appearance-none pr-10"
                        >
                          <option value="" disabled>
                            Select a project type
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
                            className="w-4 h-4 fill-current"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <div className="flex items-baseline justify-between mb-1.5">
                        <label
                          htmlFor="description"
                          className="block text-xs font-bold uppercase tracking-wider text-gray-700"
                        >
                          Project Details &amp; Material List{" "}
                          <span className="text-red-600">*</span>
                        </label>
                        <span className="text-xs text-gray-500 tabular-nums">
                          {description.length}/{MAX_DESCRIPTION_LENGTH}
                        </span>
                      </div>
                      <textarea
                        id="description"
                        name="description"
                        required
                        maxLength={MAX_DESCRIPTION_LENGTH}
                        rows={
                          showEstimatorBadge || showQuoteListBadge ? 10 : 5
                        }
                        value={description}
                        onChange={(e) => setDescriptionOverride(e.target.value)}
                        placeholder="Dimensions, preferred cedar species/grade, board lengths, timeline, or paste a list from our material estimators..."
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors resize-y"
                      />
                    </div>

                    {/* Delivery Location */}
                    <div>
                      <label
                        htmlFor="delivery"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                      >
                        Delivery Location{" "}
                        <span className="font-normal normal-case tracking-normal text-gray-500">
                          (optional &mdash; leave blank for Elgin yard pickup)
                        </span>
                      </label>
                      <input
                        type="text"
                        id="delivery"
                        name="delivery"
                        maxLength={200}
                        value={delivery}
                        onChange={(e) => setDeliveryOverride(e.target.value)}
                        placeholder="City, State, or ZIP (e.g. La Grande, OR or Kennewick, WA)"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors"
                      />
                    </div>

                    {/* Cloudflare Turnstile (renders null cleanly when site key is unset) */}
                    <TurnstileWidget
                      action="quote"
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

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={
                          sending || (turnstileRequired && !turnstileToken)
                        }
                        className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-forest-900 py-4 px-6 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase text-lg transition-colors shadow-sm flex justify-center items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <span>
                          {sending
                            ? "Sending Quote Request..."
                            : "Send Quote Request"}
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
                        We use your contact info only to prepare and follow up
                        on your lumber quote &mdash; never sold to third
                        parties. See our{" "}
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

          {/* Yard Contact, Delivery Planner & Trust Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-forest-900 text-white rounded-2xl p-6 sm:p-7 shadow-md">
              <p className="text-amber-400 text-xs font-bold uppercase tracking-[3px] mb-2">
                Talk Directly to the Yard
              </p>
              <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold uppercase tracking-wide mb-3">
                Prefer to Call?
              </h2>
              <p className="text-forest-100 text-sm leading-relaxed mb-4">
                Have board dimensions in hand or need same-day stock checks?
                Call our Elgin lumber yard directly.
              </p>
              <a
                href="tel:+15418051190"
                className="inline-flex items-center justify-center w-full bg-amber-500 hover:bg-amber-400 text-forest-900 font-bold text-lg py-3.5 px-5 rounded-lg transition-colors"
              >
                {TRACKED_PHONE_NUMBER}
              </a>

              <div className="mt-6 pt-6 border-t border-forest-700 space-y-4 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-forest-300 mb-1">
                    Yard Address
                  </p>
                  <p className="text-white font-medium">
                    810 Inkwood St
                    <br />
                    Elgin, OR 97827
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-forest-300 mb-1">
                    Yard Hours
                  </p>
                  <ul className="space-y-1 text-forest-100">
                    <li className="flex justify-between gap-2">
                      <span>Mon &ndash; Fri</span>
                      <span className="font-medium text-white">
                        8:00 AM &ndash; 5:00 PM
                      </span>
                    </li>
                    <li className="flex justify-between gap-2">
                      <span>Saturday</span>
                      <span className="font-medium text-white">
                        9:00 AM &ndash; 2:00 PM
                      </span>
                    </li>
                    <li className="flex justify-between gap-2">
                      <span>Sunday</span>
                      <span className="text-forest-300">Closed</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Compact Regional Delivery Distance & Highway Guidance */}
            <DeliveryPlannerCard
              compact
              initialQuery={delivery}
              onSelectLocation={(locationLabel) =>
                setDeliveryOverride(locationLabel)
              }
            />

            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
              <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-charcoal uppercase tracking-wide">
                What Happens Next
              </h3>
              <ul className="space-y-3 text-sm text-gray-700">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-forest-100 text-forest-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    We check current Elgin yard availability and mill pricing
                    for your exact dimensions and grade.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-forest-100 text-forest-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    We reply within 24 business hours with itemized pricing and
                    freight options if you requested delivery.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-forest-100 text-forest-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    No pressure &mdash; adjust grades, quantities, or pickup
                    timing before you commit.
                  </span>
                </li>
              </ul>

              <div className="pt-4 border-t border-gray-100 space-y-2.5">
                <Link
                  href="/estimators"
                  className="block text-sm font-semibold text-forest-800 hover:text-amber-700 transition-colors"
                >
                  Need help counting materials? Try our Free Estimators &rarr;
                </Link>
                <Link
                  href="/visualizer"
                  className="block text-sm font-semibold text-forest-800 hover:text-amber-700 transition-colors"
                >
                  Compare cedar profiles in our Cedar Visualizer &rarr;
                </Link>
                <Link
                  href="/specialty-orders"
                  className="block text-sm font-semibold text-forest-800 hover:text-amber-700 transition-colors"
                >
                  Ordering by the truckload or custom milling? &rarr;
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
