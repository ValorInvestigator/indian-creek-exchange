"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { TRACKED_PHONE_NUMBER } from "@/lib/conversions";
import TurnstileWidget, {
  isTurnstileClientEnabled,
} from "@/components/ui/TurnstileWidget";

type VisualizerPresetId =
  | "incense-cedar-fence"
  | "wrc-bevel-siding"
  | "board-and-batten"
  | "cedar-wp11-shiplap"
  | "cedar-decking"
  | "heavy-cedar-timbers";

interface CedarPreset {
  id: VisualizerPresetId;
  label: string;
  shortTag: string;
  species: string;
  profileSpecs: string;
  idealUses: string;
  installNote: string;
  previewImage: string;
  previewAlt: string;
  quoteParam: string;
  estimatorHref: string;
  estimatorLabel: string;
}

interface NormalizedBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ProcessedPhoto {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  originalName: string;
}

interface GeneratedResult {
  imageDataUrl: string;
  presetId: VisualizerPresetId;
  presetLabel: string;
  disclaimer: string;
  remainingToday?: number;
}

const CEDAR_PRESETS: CedarPreset[] = [
  {
    id: "incense-cedar-fence",
    label: "Incense Cedar Privacy Fence",
    shortTag: "Fencing",
    species: "Incense Cedar (IC) & Western Red Cedar",
    profileSpecs: "1×6 & 5/4×6 dog-ear or flat-top pickets, 4×4 posts, 2×4 rails",
    idealUses: "Residential privacy fences, wind breaks, and backyard enclosures",
    installNote:
      "Naturally rot- and insect-resistant heartwood. Pair 6 ft and 8 ft runs with 3 horizontal cedar rails and stainless fasteners.",
    previewImage: "/images/gallery/fb-11.jpg",
    previewAlt:
      "Mill-direct Incense Cedar privacy fence boards and vertical cedar pickets from Indian Creek Exchange in Elgin, Oregon",
    quoteParam: "Incense Cedar Privacy Fence",
    estimatorHref: "/estimators?tab=fence",
    estimatorLabel: "Open Fence Estimator",
  },
  {
    id: "wrc-bevel-siding",
    label: "Western Red Cedar Bevel Siding",
    shortTag: "Lap Siding",
    species: "Western Red Cedar (WRC) & Incense Cedar",
    profileSpecs: "1×6, 1×8 & 1×10 bevel lap profiles in Clear VG, STK & rough",
    idealUses: "Classic cabin, farmhouse, and Northwest home exterior lap siding",
    installNote:
      "Install over 1×3 vertical rain-screen furring with 1-1/4\" course overlap and ring-shank stainless nails.",
    previewImage: "/images/products/bevel-siding.jpg",
    previewAlt:
      "Western Red Cedar horizontal bevel lap siding with warm natural grain from Indian Creek Exchange",
    quoteParam: "Western Red Cedar Bevel Siding",
    estimatorHref: "/estimators?tab=siding",
    estimatorLabel: "Open Siding Estimator",
  },
  {
    id: "board-and-batten",
    label: "Cedar Board & Batten Siding",
    shortTag: "Vertical Siding",
    species: "Western Red Cedar & Incense Cedar",
    profileSpecs: "1×10 or 1×12 rough-sawn vertical boards + 1×3 cedar battens",
    idealUses: "Mountain cabins, barns, shops, ADUs, and modern rustic gables",
    installNote:
      "Use horizontal strapping over a drainage mat behind vertical boards, and seal fresh end cuts before hanging.",
    previewImage: "/images/products/board-batten.jpg",
    previewAlt:
      "Vertical cedar board and batten siding installation showing wide rough boards and narrow battens",
    quoteParam: "Cedar Board & Batten Siding",
    estimatorHref: "/estimators?tab=siding",
    estimatorLabel: "Open Siding Estimator",
  },
  {
    id: "cedar-wp11-shiplap",
    label: "Cedar WP11 Channel Rustic / Shiplap",
    shortTag: "Shiplap & WP11",
    species: "Western Red Cedar (STK & Pecky Grades)",
    profileSpecs: "1×6, 1×8 & 5/4×6–5/4×12 WP11 channel rustic and shiplap profiles",
    idealUses: "Exterior walls, covered porch ceilings, soffits, and interior accent walls",
    installNote:
      "Interlocking lap edge creates crisp shadow lines while shedding Eastern Oregon rain and wind-driven snow.",
    previewImage: "/images/products/cedar-shiplap-channel.webp",
    previewAlt:
      "Western Red Cedar WP11 channel rustic and shiplap siding boards showing recessed shadow reveal",
    quoteParam: "Cedar WP11 Channel Rustic / Shiplap",
    estimatorHref: "/estimators?tab=siding",
    estimatorLabel: "Open Siding Estimator",
  },
  {
    id: "cedar-decking",
    label: "5/4×6 Cedar Patio Decking",
    shortTag: "Decking",
    species: "Western Red Cedar & Incense Cedar",
    profileSpecs: "5/4×6 eased-edge S4S and 2×6 heavy cedar decking",
    idealUses: "Backyard decks, wrap-around porches, hot tub pads, and steps",
    installNote:
      "Space boards 1/8\" apart on 16\" O.C. joists with stainless or coated #10 deck screws for long-term drainage.",
    previewImage: "/images/products/cedar-decking.jpg",
    previewAlt:
      "5/4x6 eased-edge Western Red Cedar patio decking boards with natural warm tone",
    quoteParam: "5/4x6 Cedar Decking",
    estimatorHref: "/estimators?tab=deck",
    estimatorLabel: "Open Deck Estimator",
  },
  {
    id: "heavy-cedar-timbers",
    label: "Heavy Western Red Cedar Timbers",
    shortTag: "Beams & Posts",
    species: "Western Red Cedar (Rough-Sawn & Surfaced)",
    profileSpecs: "4×6, 4×8, 4×10, 6×6, 6×8, 6×10, 6×12 & 8×8 structural timbers",
    idealUses: "Entryway porch posts, pergolas, gable trusses, and covered pavilions",
    installNote:
      "Pair heavy timbers with above-grade concrete pier post bases and black powder-coated or galvanized steel brackets.",
    previewImage: "/images/yard/ICE-10.jpg",
    previewAlt:
      "Heavy rough-sawn Western Red Cedar timbers and beams stacked at the Indian Creek Exchange yard in Elgin, Oregon",
    quoteParam: "Heavy Western Red Cedar Timbers (6x6 - 8x8)",
    estimatorHref: "/estimators?tab=board",
    estimatorLabel: "Open Bd. Ft. Calculator",
  },
];

const MAX_UPLOAD_EDGE_PX = 1280;
const JPEG_QUALITY = 0.85;

function isLikelyHeic(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  const lowerType = file.type.toLowerCase();
  return (
    lowerName.endsWith(".heic") ||
    lowerName.endsWith(".heif") ||
    lowerType.includes("heic") ||
    lowerType.includes("heif")
  );
}

async function decodeToCanvasSource(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall through to HTMLImageElement decode for older browser compatibility
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode_failed"));
      el.src = objectUrl;
    });

    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

async function processPhotoInBrowser(file: File): Promise<ProcessedPhoto> {
  const source = await decodeToCanvasSource(file);
  try {
    const longestEdge = Math.max(source.width, source.height);
    const scale =
      longestEdge > MAX_UPLOAD_EDGE_PX ? MAX_UPLOAD_EDGE_PX / longestEdge : 1;
    const targetWidth = Math.max(1, Math.round(source.width * scale));
    const targetHeight = Math.max(1, Math.round(source.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("canvas_unavailable");
    }

    // Fill white backdrop in case a transparent PNG is uploaded
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    source.draw(ctx, targetWidth, targetHeight);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("encode_failed"));
        },
        "image/jpeg",
        JPEG_QUALITY
      );
    });

    const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);

    return {
      blob,
      dataUrl,
      width: targetWidth,
      height: targetHeight,
      originalName: file.name,
    };
  } finally {
    source.cleanup();
  }
}

export default function VisualizerPage() {
  const [liveEnabled, setLiveEnabled] = useState<boolean | null>(null);
  const [selectedPresetId, setSelectedPresetId] =
    useState<VisualizerPresetId>("wrc-bevel-siding");

  // Live uploader state
  const [photo, setPhoto] = useState<ProcessedPhoto | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [processingPhoto, setProcessingPhoto] = useState(false);

  // Optional click-and-drag region box
  const [regionBox, setRegionBox] = useState<NormalizedBox | null>(null);
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number } | null>(
    null
  );
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  // Turnstile + generation state
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");
  const [result, setResult] = useState<GeneratedResult | null>(null);

  // Before/After comparison slider (0..100%)
  const [sliderPos, setSliderPos] = useState(50);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/visualizer", {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : { enabled: false }))
      .then((data: { enabled?: boolean }) => {
        setLiveEnabled(Boolean(data?.enabled));
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLiveEnabled(false);
        }
      });

    return () => controller.abort();
  }, []);

  const activePreset =
    CEDAR_PRESETS.find((p) => p.id === selectedPresetId) ?? CEDAR_PRESETS[0];

  const turnstileRequired = isTurnstileClientEnabled();

  const handleTurnstileToken = useCallback((token: string | null) => {
    setTurnstileToken(token);
  }, []);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoError("");
    setGenerateError("");
    setResult(null);
    setRegionBox(null);

    if (isLikelyHeic(file)) {
      setPhoto(null);
      setPhotoError(
        "iPhone HEIC photos aren't directly supported by all web browsers. On iPhone, tap Share → Copy/Save as JPEG, or switch Settings → Camera → Formats to Most Compatible and upload the JPEG photo."
      );
      return;
    }

    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (file.type && !allowedTypes.has(file.type.toLowerCase())) {
      setPhoto(null);
      setPhotoError(
        "Please upload a standard JPEG, PNG, or WebP photograph (not SVG, GIF, or PDF)."
      );
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setPhoto(null);
      setPhotoError(
        "That photo file is over 25 MB. Please choose a standard camera photo."
      );
      return;
    }

    setProcessingPhoto(true);
    try {
      const processed = await processPhotoInBrowser(file);
      setPhoto(processed);
    } catch {
      setPhoto(null);
      setPhotoError(
        "We couldn't decode that image file in your browser. If you're on an iPhone, please export or share the photo as a standard JPEG and try again."
      );
    } finally {
      setProcessingPhoto(false);
    }
  }

  function getRelativePoint(
    clientX: number,
    clientY: number
  ): { x: number; y: number } | null {
    const el = previewContainerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    return { x, y };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!photo) return;
    const pt = getRelativePoint(e.clientX, e.clientY);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragOrigin(pt);
    setRegionBox({ x: pt.x, y: pt.y, w: 0, h: 0 });
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragOrigin) return;
    const pt = getRelativePoint(e.clientX, e.clientY);
    if (!pt) return;
    const x = Math.min(dragOrigin.x, pt.x);
    const y = Math.min(dragOrigin.y, pt.y);
    const w = Math.abs(pt.x - dragOrigin.x);
    const h = Math.abs(pt.y - dragOrigin.y);
    setRegionBox({ x, y, w, h });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragOrigin) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragOrigin(null);
    setRegionBox((prev) => {
      if (!prev || prev.w < 0.05 || prev.h < 0.05) {
        return null;
      }
      return prev;
    });
  }

  async function handleGeneratePreview() {
    if (!photo) {
      setGenerateError("Please upload a photo of your home or yard first.");
      return;
    }
    if (turnstileRequired && !turnstileToken) {
      setGenerateError(
        "Please complete the quick security verification check below before generating a preview."
      );
      return;
    }

    setGenerating(true);
    setGenerateError("");

    try {
      const formData = new FormData();
      formData.append("image", photo.blob, "project-photo.jpg");
      formData.append("presetId", activePreset.id);
      if (turnstileToken) {
        formData.append("turnstileToken", turnstileToken);
      }
      if (regionBox && regionBox.w >= 0.05 && regionBox.h >= 0.05) {
        formData.append("box", JSON.stringify(regionBox));
      }

      const res = await fetch("/api/visualizer", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json().catch(() => null)) as
        | (Partial<GeneratedResult> & { error?: string; configured?: boolean })
        | null;

      if (!res.ok || !payload?.imageDataUrl) {
        if (payload?.configured === false) {
          setLiveEnabled(false);
        }
        setGenerateError(
          payload?.error ||
            `We couldn't generate that preview right now. Please try again or call ${TRACKED_PHONE_NUMBER}.`
        );
        return;
      }

      setResult({
        imageDataUrl: payload.imageDataUrl,
        presetId: payload.presetId ?? activePreset.id,
        presetLabel: payload.presetLabel ?? activePreset.label,
        disclaimer:
          payload.disclaimer ??
          "AI preview — natural cedar grain, knots, and color tones vary by mill run.",
        remainingToday: payload.remainingToday,
      });
      setSliderPos(50);
    } catch {
      setGenerateError(
        `Unable to reach our preview server right now. Please check your connection or call ${TRACKED_PHONE_NUMBER}.`
      );
    } finally {
      setGenerating(false);
      // Single-use Turnstile token must refresh after each server attempt
      setTurnstileToken(null);
      setTurnstileReset((prev) => prev + 1);
    }
  }

  function handleDownloadPreview() {
    if (!result) return;
    const link = document.createElement("a");
    link.href = result.imageDataUrl;
    link.download = `indian-creek-exchange-${result.presetId}-preview.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handleClearPhoto() {
    setPhoto(null);
    setResult(null);
    setRegionBox(null);
    setPhotoError("");
    setGenerateError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const isLive = liveEnabled === true;

  return (
    <div className="bg-offwhite min-h-screen">
      {/* Hero Section (100% visible immediately on SSR — zero opacity-0 animation) */}
      <section className="bg-forest-900 py-14 md:py-20 relative overflow-hidden">
        <Image
          src="/images/yard/ICE-10.jpg"
          alt="Mill-direct Western Red Cedar and Incense Cedar stacks at Indian Creek Exchange in Elgin, Oregon"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-forest-900/70 to-forest-900/95"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <p className="text-amber-400 font-bold text-xs sm:text-sm uppercase tracking-[3px]">
              Indian Creek Exchange &bull; Elgin, OR
            </p>
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 bg-forest-800 border border-forest-600 text-forest-100 text-xs font-semibold px-3 py-1 rounded-full">
                <span
                  className="w-2 h-2 rounded-full bg-amber-400"
                  aria-hidden="true"
                />
                Live Photo Visualizer Ready
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs font-semibold px-3 py-1 rounded-full">
                Interactive Photo Upload Coming Soon &mdash; Request a Free Cedar
                Quote Today
              </span>
            )}
          </div>

          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl lg:text-6xl font-bold text-white uppercase tracking-wide">
            {isLive
              ? "AI Cedar Project Visualizer"
              : "Cedar Style Lookbook & Visualizer"}
          </h1>
          <p className="mt-4 text-forest-100 text-lg md:text-xl max-w-3xl leading-relaxed">
            {isLive
              ? "Upload a photo of your fence line, home exterior, deck, or porch and preview six genuine mill-direct cedar profiles stocked at our Elgin yard — before you order a single board."
              : "Compare six real Western Red Cedar and Incense Cedar profiles stocked at our Elgin lumber yard — inspect profile specs, estimate materials, or jump straight to a mill-direct quote."}
          </p>
        </div>
      </section>

      {/* Main Interactive Area */}
      <section className="py-10 md:py-14">
        <div className="max-w-6xl mx-auto px-4 space-y-10">
          {/* LIVE AI VISUALIZER MODE */}
          {isLive && (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="p-6 sm:p-8 border-b border-gray-200 bg-forest-50/50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
                      Preview Cedar on Your Own Photo
                    </h2>
                    <p className="text-sm text-gray-600 mt-1">
                      Step 1: Pick a cedar preset below. Step 2: Upload a clear
                      daytime photo (JPEG, PNG, or WebP). Step 3: Generate your
                      before/after preview.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-forest-800 bg-white border border-forest-200 px-3 py-1.5 rounded-lg self-start md:self-auto shrink-0">
                    Up to 2 free AI previews per day
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Uploader, Region Box, Turnstile & Submit */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Selected Preset Pill */}
                  <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-offwhite border border-gray-200">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-gray-200">
                      <Image
                        src={activePreset.previewImage}
                        alt={activePreset.previewAlt}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                        Active Cedar Preset
                      </p>
                      <p className="font-bold text-charcoal text-sm sm:text-base truncate">
                        {activePreset.label}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {activePreset.species}
                      </p>
                    </div>
                  </div>

                  {/* Photo File Input */}
                  <div>
                    <label
                      htmlFor="visualizer-photo-input"
                      className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2"
                    >
                      1. Upload Project Photo (JPEG, PNG, or WebP)
                    </label>
                    <input
                      ref={fileInputRef}
                      id="visualizer-photo-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileSelect}
                      className="block w-full text-sm text-gray-700 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:uppercase file:tracking-wider file:bg-forest-700 file:text-white hover:file:bg-forest-800 file:cursor-pointer border border-gray-300 rounded-lg bg-gray-50 p-2"
                    />
                    <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                      Photos are automatically resized in your browser (max
                      1280px) with GPS/EXIF metadata stripped before upload.
                      iPhone users: if a{" "}
                      <span className="font-mono">.heic</span> file isn&apos;t
                      accepted, export or share it as a JPEG first.
                    </p>
                    {processingPhoto && (
                      <p className="text-xs font-semibold text-forest-700 mt-2">
                        Optimizing photo and stripping EXIF metadata...
                      </p>
                    )}
                    {photoError && (
                      <div
                        role="alert"
                        className="mt-2 bg-amber-50 border border-amber-300 text-amber-900 rounded-lg px-3.5 py-2.5 text-xs leading-relaxed"
                      >
                        {photoError}
                      </div>
                    )}
                  </div>

                  {/* Preset Quick Picker */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                      2. Choose Cedar Profile Preset
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {CEDAR_PRESETS.map((preset) => {
                        const selected = preset.id === activePreset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setSelectedPresetId(preset.id)}
                            className={`text-left px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                              selected
                                ? "bg-forest-700 text-white border-forest-700 shadow-sm"
                                : "bg-white text-charcoal border-gray-300 hover:border-forest-500 hover:bg-forest-50"
                            }`}
                          >
                            <span className="block font-bold leading-snug">
                              {preset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Turnstile Security Verification */}
                  <div>
                    <TurnstileWidget
                      action="visualizer"
                      onToken={handleTurnstileToken}
                      resetSignal={turnstileReset}
                    />
                  </div>

                  {generateError && (
                    <div
                      role="alert"
                      className="bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 text-sm"
                    >
                      {generateError}
                    </div>
                  )}

                  {/* Generate Button */}
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={handleGeneratePreview}
                      disabled={
                        !photo ||
                        processingPhoto ||
                        generating ||
                        (turnstileRequired && !turnstileToken)
                      }
                      className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-forest-900 font-[family-name:var(--font-heading)] font-bold uppercase tracking-wider text-base py-4 px-6 rounded-lg shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      {generating
                        ? "Generating AI Cedar Preview (~15s)..."
                        : "Generate AI Cedar Preview"}
                    </button>

                    {photo && (
                      <button
                        type="button"
                        onClick={handleClearPhoto}
                        className="w-full text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-charcoal py-2 cursor-pointer"
                      >
                        Choose a Different Photo
                      </button>
                    )}

                    <p className="text-xs text-gray-500 leading-relaxed bg-offwhite border border-gray-200 rounded-lg p-3">
                      <strong>Zero-Storage Privacy:</strong> Your photo is
                      processed in memory for your preview and never stored on
                      our servers. See our{" "}
                      <Link
                        href="/privacy"
                        className="underline hover:text-forest-800"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </p>
                  </div>
                </div>

                {/* Right Column: Photo Preview / Region Selector OR Before-After Comparison Slider */}
                <div className="lg:col-span-7 space-y-4">
                  {result && photo ? (
                    <div className="space-y-4">
                      {/* Mandatory Honesty Pill */}
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-300 rounded-xl px-4 py-2.5">
                        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
                          AI Preview &mdash; Natural Cedar Grain &amp; Knots
                          Vary
                        </span>
                        {typeof result.remainingToday === "number" && (
                          <span className="text-xs font-semibold text-amber-800">
                            {result.remainingToday}{" "}
                            {result.remainingToday === 1
                              ? "preview"
                              : "previews"}{" "}
                            remaining today
                          </span>
                        )}
                      </div>

                      {/* Before / After Swipe Comparison */}
                      <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-gray-300 bg-charcoal select-none">
                        {/* After (Generated Cedar Preview) base layer */}
                        <Image
                          src={result.imageDataUrl}
                          alt={`AI cedar preview with ${result.presetLabel}`}
                          fill
                          unoptimized
                          sizes="(max-width: 1024px) 100vw, 680px"
                          className="object-contain bg-charcoal"
                        />

                        {/* Before (Original Photo) clipped layer */}
                        <div
                          className="absolute inset-0"
                          style={{
                            clipPath: `inset(0 ${100 - sliderPos}% 0 0)`,
                          }}
                        >
                          <Image
                            src={photo.dataUrl}
                            alt="Original uploaded project photo"
                            fill
                            unoptimized
                            sizes="(max-width: 1024px) 100vw, 680px"
                            className="object-contain bg-charcoal"
                          />
                        </div>

                        {/* Divider Line */}
                        <div
                          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.65)]"
                          style={{ left: `${sliderPos}%` }}
                          aria-hidden="true"
                        >
                          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-amber-500 text-forest-900 font-bold text-xs flex items-center justify-center shadow-md border-2 border-white">
                            &harr;
                          </div>
                        </div>

                        {/* Corner Labels */}
                        <span className="pointer-events-none absolute top-3 left-3 bg-charcoal/80 text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                          Before
                        </span>
                        <span className="pointer-events-none absolute top-3 right-3 bg-forest-900/90 text-amber-300 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                          After: {result.presetLabel}
                        </span>
                      </div>

                      {/* Accessible Range Slider Control */}
                      <div className="px-1">
                        <label
                          htmlFor="before-after-slider"
                          className="flex items-center justify-between text-xs font-semibold text-gray-600 mb-1.5"
                        >
                          <span>Drag slider to compare Before &amp; After</span>
                          <span className="tabular-nums">{sliderPos}%</span>
                        </label>
                        <input
                          id="before-after-slider"
                          type="range"
                          min={0}
                          max={100}
                          value={sliderPos}
                          onChange={(e) => setSliderPos(Number(e.target.value))}
                          className="w-full accent-forest-700 cursor-pointer"
                        />
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed">
                        {result.disclaimer} Visit our Elgin yard at 810 Inkwood
                        St to inspect real mill bundles in person.
                      </p>

                      {/* Result Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-3 pt-1">
                        <Link
                          href={`/quote?project=${encodeURIComponent(activePreset.quoteParam)}`}
                          className="flex-1 inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 font-bold text-sm uppercase tracking-wider px-6 py-3.5 rounded-lg transition-colors shadow-sm text-center"
                        >
                          Request Quote for This Cedar Profile
                        </Link>
                        <button
                          type="button"
                          onClick={handleDownloadPreview}
                          className="inline-flex items-center justify-center border-2 border-forest-700 text-forest-800 hover:bg-forest-50 font-bold text-sm uppercase tracking-wider px-5 py-3 rounded-lg transition-colors cursor-pointer"
                        >
                          Download Preview
                        </button>
                      </div>
                    </div>
                  ) : photo ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-forest-800">
                          Optional: Drag a box to focus on one wall, fence, or
                          deck area
                        </p>
                        {regionBox && (
                          <button
                            type="button"
                            onClick={() => setRegionBox(null)}
                            className="text-xs font-bold text-amber-700 hover:text-amber-800 underline cursor-pointer"
                          >
                            Clear Selection
                          </button>
                        )}
                      </div>

                      <div
                        ref={previewContainerRef}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                        className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border-2 border-dashed border-forest-400 bg-charcoal cursor-crosshair touch-none select-none"
                      >
                        <Image
                          src={photo.dataUrl}
                          alt="Uploaded project photo ready for cedar visualization"
                          fill
                          unoptimized
                          sizes="(max-width: 1024px) 100vw, 680px"
                          className="object-contain pointer-events-none"
                        />

                        {regionBox && regionBox.w > 0.01 && regionBox.h > 0.01 && (
                          <div
                            className="pointer-events-none absolute border-2 border-amber-400 bg-amber-400/20 shadow-sm"
                            style={{
                              left: `${regionBox.x * 100}%`,
                              top: `${regionBox.y * 100}%`,
                              width: `${regionBox.w * 100}%`,
                              height: `${regionBox.h * 100}%`,
                            }}
                          />
                        )}
                      </div>

                      <p className="text-xs text-gray-500">
                        Ready to visualize: {photo.width}&times;{photo.height}px
                        optimized JPEG (EXIF removed).
                        {regionBox
                          ? " Focused region selected — only that target area will be updated."
                          : " Leave unselected to automatically detect and update the main surface."}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl border-2 border-dashed border-gray-300 bg-offwhite p-8 sm:p-12 text-center flex flex-col items-center justify-center min-h-[340px]">
                      <div className="w-14 h-14 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center mb-4">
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
                            strokeWidth={1.8}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                      <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase tracking-wide">
                        Upload a Photo to Start
                      </h3>
                      <p className="text-sm text-gray-600 max-w-md mt-2 leading-relaxed">
                        Daytime exterior shots facing straight-on or at a slight
                        angle produce the sharpest cedar grain previews.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* LOOKBOOK & REAL-YARD SWATCH PREVIEWER (Featured when liveEnabled is false; Reference gallery when liveEnabled is true) */}
          <div className="space-y-8">
            {!isLive && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="grid lg:grid-cols-12">
                  {/* Large Active Yard Swatch Preview */}
                  <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] bg-charcoal">
                    <Image
                      src={activePreset.previewImage}
                      alt={activePreset.previewAlt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 660px"
                      className="object-cover"
                    />
                    <div className="absolute top-4 left-4 bg-forest-900/90 text-amber-300 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-md">
                      Real Yard Stock &bull; {activePreset.shortTag}
                    </div>
                  </div>

                  {/* Active Profile Specs & Direct CTAs */}
                  <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[2.5px] text-forest-700 mb-2">
                        Elgin Cedar Lookbook
                      </p>
                      <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
                        {activePreset.label}
                      </h2>

                      <dl className="mt-5 space-y-3 text-sm">
                        <div className="border-b border-gray-100 pb-3">
                          <dt className="text-xs font-bold uppercase tracking-wider text-gray-500">
                            Species
                          </dt>
                          <dd className="text-charcoal font-medium mt-0.5">
                            {activePreset.species}
                          </dd>
                        </div>
                        <div className="border-b border-gray-100 pb-3">
                          <dt className="text-xs font-bold uppercase tracking-wider text-gray-500">
                            Common Profiles &amp; Sizes
                          </dt>
                          <dd className="text-charcoal font-medium mt-0.5">
                            {activePreset.profileSpecs}
                          </dd>
                        </div>
                        <div className="border-b border-gray-100 pb-3">
                          <dt className="text-xs font-bold uppercase tracking-wider text-gray-500">
                            Best For
                          </dt>
                          <dd className="text-gray-700 mt-0.5">
                            {activePreset.idealUses}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-bold uppercase tracking-wider text-gray-500">
                            Elgin Yard Note
                          </dt>
                          <dd className="text-gray-700 mt-0.5 leading-relaxed">
                            {activePreset.installNote}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="space-y-3 pt-2">
                      <Link
                        href={`/quote?project=${encodeURIComponent(activePreset.quoteParam)}`}
                        className="w-full inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 font-bold text-sm uppercase tracking-wider px-6 py-3.5 rounded-lg transition-colors shadow-sm"
                      >
                        Request Quote for This Cedar Profile
                      </Link>
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          href={activePreset.estimatorHref}
                          className="inline-flex items-center justify-center border border-forest-700 text-forest-800 hover:bg-forest-50 font-bold text-xs uppercase tracking-wider px-3 py-2.5 rounded-lg transition-colors text-center"
                        >
                          {activePreset.estimatorLabel}
                        </Link>
                        <Link
                          href="/products"
                          className="inline-flex items-center justify-center border border-gray-300 text-charcoal hover:bg-gray-50 font-bold text-xs uppercase tracking-wider px-3 py-2.5 rounded-lg transition-colors text-center"
                        >
                          Browse All Cedar
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* All 6 Real-Yard Pure-Cedar Preset Cards */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
                <div>
                  <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
                    6 Mill-Direct Cedar Styles Stocked in Elgin
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Click any style to inspect species notes, select it as your
                    active preset, or jump straight to a free quote.
                  </p>
                </div>
                <p className="text-xs text-gray-500">
                  Natural cedar grain, knots &amp; tone vary by mill run.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {CEDAR_PRESETS.map((preset) => {
                  const isSelected = preset.id === activePreset.id;
                  return (
                    <article
                      key={preset.id}
                      className={`bg-white rounded-xl overflow-hidden border transition-all flex flex-col ${
                        isSelected
                          ? "border-forest-700 ring-2 ring-forest-700/20 shadow-md"
                          : "border-gray-200 hover:border-forest-400 shadow-sm"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedPresetId(preset.id)}
                        className="text-left group cursor-pointer"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-charcoal">
                          <Image
                            src={preset.previewImage}
                            alt={preset.previewAlt}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                            className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <span className="absolute top-3 left-3 bg-forest-900/85 text-amber-300 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                            {preset.shortTag}
                          </span>
                          {isSelected && (
                            <span className="absolute top-3 right-3 bg-amber-500 text-forest-900 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                              Selected
                            </span>
                          )}
                        </div>
                        <div className="p-5 pb-3">
                          <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase tracking-wide group-hover:text-forest-800 transition-colors">
                            {preset.label}
                          </h3>
                          <p className="text-xs font-semibold text-forest-700 mt-1">
                            {preset.species}
                          </p>
                          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                            {preset.profileSpecs}
                          </p>
                        </div>
                      </button>

                      <div className="px-5 pb-5 pt-2 mt-auto flex items-center justify-between gap-3 border-t border-gray-100">
                        <Link
                          href={`/quote?project=${encodeURIComponent(preset.quoteParam)}`}
                          className="text-xs font-bold uppercase tracking-wider text-forest-800 hover:text-amber-700 transition-colors"
                        >
                          Request Quote &rarr;
                        </Link>
                        <Link
                          href={preset.estimatorHref}
                          className="text-xs font-semibold text-gray-600 hover:text-forest-800 transition-colors"
                        >
                          {preset.estimatorLabel}
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Bottom Yard Visit & Call Bar */}
            <div className="bg-forest-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="text-amber-400 text-xs font-bold uppercase tracking-[3px] mb-1.5">
                  See Real Cedar Grain in Person
                </p>
                <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold uppercase tracking-wide">
                  Visit Our Elgin Yard or Call for Samples
                </h2>
                <p className="text-forest-100 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
                  Stop by 810 Inkwood St in Elgin (Mon&ndash;Fri 8:00 AM&ndash;5:00
                  PM, Sat 9:00 AM&ndash;2:00 PM) to compare Western Red Cedar and
                  Incense Cedar grades side by side, or call our yard desk directly.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <Link
                  href="/quote"
                  className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 font-bold text-sm uppercase tracking-wider px-6 py-3.5 rounded-lg transition-colors"
                >
                  Request a Free Quote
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
        </div>
      </section>
    </div>
  );
}
