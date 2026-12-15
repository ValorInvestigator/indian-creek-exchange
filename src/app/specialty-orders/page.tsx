"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  fireLeadConversion,
  getStoredAttribution,
  persistAttributionFromUrl,
  TRACKED_PHONE_NUMBER,
} from "@/lib/conversions";

// Full product catalog for instant inventory lookup
const ALL_PRODUCTS = [
  "1x6 WRC Outs S4S SE Dry",
  "1x10 IC STK Shim S1S2E Dry",
  "1x12 IC Shim S1S2E Dry",
  "1x4 WRC Dimensional",
  "1x6 WRC Dimensional",
  "1x8 WRC Dimensional",
  "2x4 IC Dimensional",
  "2x6 IC Dimensional",
  "2x8 IC Dimensional",
  "2x10 IC Dimensional",
  "2x12 IC Dimensional",
  "3x12 IC Dimensional",
  "6x6 Timbers",
  "6x8 Timbers",
  "6x10 Timbers",
  "6x12 Timbers",
  "1x4 WRC Cedar Bevel Siding (Clear VG)",
  "1x8 IC Cedar Bevel Siding (Stained, RBHB)",
  "1x12 IC Cedar Bevel Siding (Rough)",
  "1x4 Cedar WP4 Paneling",
  "1x6 Cedar WP4 Paneling",
  "1x8 Cedar WP4 Paneling",
  "1x4 Cedar WP11 Siding",
  "1x6 Cedar WP11 Siding",
  "1x8 Cedar WP11 Siding",
  "5/4x6 Pecky Cedar WP11 Siding",
  "5/4x8 Cedar WP11 Siding",
  "5/4x12 Pecky Cedar WP11 Siding",
  "5/4x6 Cedar Decking (S4S)",
  "2x6 Cedar Decking",
  "2x8 Cedar Decking",
  "2x6 Redwood Decking",
  "2x8 Redwood Decking",
  "2x3 IC Fencing Staves",
  "5/4x6 Fencing Pickets",
  "5/4x8 Fencing Pickets",
  "3/4x6 Fencing Pickets",
  "3/4x8 Fencing Pickets",
  "3x6 Fencing Rails",
  "3x8 Fencing Rails",
  "Western Red Blue Stain Pine",
  '4" Pine Pattern',
  '6" Pine Pattern',
  '8" Pine Pattern',
  '10" Pine Pattern',
  '12" Pine Pattern',
  '4" Pine Ceiling',
  '4" Pine Moulding',
] as const;

const PROJECT_TYPES = [
  "Subdivision / Multi-Home Development",
  "Commercial Construction",
  "Contractor Bulk Order",
  "Specialty Species or Custom Dimension",
  "Large Fencing Project",
  "Large Decking / Siding Project",
  "Other",
] as const;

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

export default function SpecialtyOrdersPage() {
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("");
  const [species, setSpecies] = useState("");
  const [quantity, setQuantity] = useState("");
  const [delivery, setDelivery] = useState("");
  const [timeline, setTimeline] = useState("");
  const [notes, setNotes] = useState("");
  const [companyFax, setCompanyFax] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Capture UTM parameters and gclid on direct landing (sessionStorage only)
  useEffect(() => {
    persistAttributionFromUrl();
  }, []);

  const searchResults = useMemo(() => {
    const trimmed = search.trim();
    if (trimmed.length < 2) return [];
    const q = trimmed.toLowerCase();
    return ALL_PRODUCTS.filter((p) => p.toLowerCase().includes(q));
  }, [search]);

  function handleSelectForBulkForm(product: string) {
    setSpecies(product);
    const formEl = document.getElementById("specialty-order-form");
    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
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
    setNotes("");
    setCompanyFax("");
    setError("");
    setSubmitted(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");

    const attribution = getStoredAttribution();
    const requestBody = {
      name: name.trim(),
      company: company.trim(),
      phone: phone.trim(),
      email: email.trim(),
      projectType,
      species: species.trim(),
      quantity: quantity.trim(),
      delivery: delivery.trim(),
      timeline: timeline.trim(),
      notes: notes.trim(),
      company_fax: companyFax,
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
        }
        setSubmitted(true);
      } else {
        setError(
          payload?.error ||
            `Something went wrong sending your inquiry. Please call us at ${TRACKED_PHONE_NUMBER}.`
        );
      }
    } catch {
      setError(
        `Unable to reach our server right now. Please call us directly at ${TRACKED_PHONE_NUMBER}.`
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="bg-offwhite min-h-screen">
      {/* Hero */}
      <section className="bg-forest-900 py-16 md:py-24 relative overflow-hidden">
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
            buyers: if you need cedar by the truckload or milled to custom
            specs, search our stock below or submit a specialty order directly.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#specialty-order-form"
              className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 font-bold text-sm uppercase tracking-wider px-7 py-3.5 rounded-lg transition-colors shadow-sm"
            >
              Submit Bulk / Specialty Order
            </a>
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

      {/* Live Inventory Search */}
      <section className="bg-white border-b border-gray-200 py-10">
        <div className="max-w-3xl mx-auto px-4">
          <label
            htmlFor="specialty-inventory-search"
            className="block text-center text-xs font-bold uppercase tracking-widest text-gray-500 mb-3"
          >
            Search Our Yard &amp; Mill Inventory
          </label>
          <div className="relative">
            <input
              id="specialty-inventory-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. 2x6 cedar, bevel siding, 6x6 timbers, WP11..."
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

          {search.trim().length >= 2 && (
            <div className="mt-3">
              {searchResults.length > 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl shadow-md overflow-hidden">
                  <div className="px-5 py-2.5 bg-forest-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-forest-800">
                    {searchResults.length}{" "}
                    {searchResults.length === 1 ? "Matching Product" : "Matching Products"}
                  </div>
                  <div className="divide-y divide-gray-100">
                    {searchResults.map((product) => (
                      <div
                        key={product}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5 hover:bg-forest-50/60 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-2 h-2 rounded-full bg-forest-600 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-charcoal font-medium text-sm sm:text-base">
                            {product}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 pl-5 sm:pl-0 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSelectForBulkForm(product)}
                            className="text-xs font-bold uppercase tracking-wider text-forest-700 hover:text-forest-900 cursor-pointer"
                          >
                            Bulk Inquiry &darr;
                          </button>
                          <Link
                            href={`/quote?project=${encodeURIComponent(product)}`}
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
                      Not listed &mdash; that&apos;s exactly what this page is for.
                    </p>
                    <p className="text-amber-800 text-sm mt-1">
                      We can source custom dimensions, specialty grades, and
                      full mill runs. Fill out the specialty order form below
                      and our wholesale team will contact you directly.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Value Props (Crisp SVG Icons) */}
      <section className="py-12 bg-offwhite">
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
              Cedar, Incense Cedar, Redwood, and Specialty Pine.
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

      {/* Specialty Order Form */}
      <section
        id="specialty-order-form"
        className="py-14 md:py-20 bg-white border-t border-gray-200"
      >
        <div className="max-w-3xl mx-auto px-4">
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
                Our wholesale team has received your specs and will contact you
                directly with mill-direct volume pricing and lead times.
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
              <button
                type="button"
                onClick={handleResetForm}
                className="mt-8 text-sm font-bold uppercase tracking-wider text-forest-800 hover:text-amber-700 transition-colors cursor-pointer"
              >
                Submit Another Specialty Order
              </button>
            </div>
          ) : (
            <div>
              <div className="text-center mb-10">
                <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-3">
                  Specialty &amp; Bulk Order Form
                </h2>
                <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
                  For truckload volume, custom milling, hard-to-find lengths,
                  and commercial contractor pricing. Our wholesale team responds
                  directly.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 sm:p-10"
              >
                {/* Honeypot outside space-y-6 so Tailwind v4 never injects extra margin */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="specialty-company-fax">Company Fax</label>
                  <input
                    type="text"
                    id="specialty-company-fax"
                    name="company_fax"
                    value={companyFax}
                    onChange={(e) => setCompanyFax(e.target.value)}
                    tabIndex={-1}
                    autoComplete="new-password"
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-6">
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
                        maxLength={120}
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
                        maxLength={40}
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
                        placeholder="e.g. Western Red Cedar, 2x6, Clear VG"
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
                        Delivery Location <span className="text-red-600">*</span>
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
                        {notes.length}/2000
                      </span>
                    </div>
                    <textarea
                      id="specialty-notes"
                      name="notes"
                      rows={4}
                      maxLength={2000}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Specs, dimensions, grades, custom milling profile, phasing schedule, or job-site unloading requirements..."
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 text-charcoal bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-forest-600 transition-colors resize-y"
                    />
                  </div>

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
                      disabled={sending}
                      className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-forest-900 py-4 px-6 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase text-lg transition-colors shadow-sm flex justify-center items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span>
                        {sending ? "Sending Inquiry..." : "Submit Specialty Order"}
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
