import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  checkDistributedRateLimit,
  isTurnstileServerConfigured,
  isUpstashConfigured,
  verifyRequestOrigin,
  verifyTurnstileToken,
} from "@/lib/form-security";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_CONTENT_LENGTH_BYTES = 4_400_000;
const MAX_FILE_BYTES = 3_500_000;
const MAX_IMAGE_EDGE_PX = 2048;
const MAX_IMAGE_PIXELS = 4_194_304;
const GEMINI_INTERACTIONS_URL =
  "https://generativelanguage.googleapis.com/v1beta/interactions";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
} as const;

type VisualizerPresetId =
  | "incense-cedar-fence"
  | "wrc-bevel-siding"
  | "board-and-batten"
  | "cedar-wp11-shiplap"
  | "cedar-decking"
  | "heavy-cedar-timbers";

interface VisualizerPresetConfig {
  id: VisualizerPresetId;
  label: string;
  swatchFile: string;
  serverPrompt: string;
}

const VISUALIZER_PRESETS: Record<VisualizerPresetId, VisualizerPresetConfig> = {
  "incense-cedar-fence": {
    id: "incense-cedar-fence",
    label: "Incense Cedar Privacy Fence",
    swatchFile: "incense-cedar-fence.jpg",
    serverPrompt:
      "Architectural photo edit. Image 1 is a customer's property photo; Image 2 is a genuine mill-direct Incense Cedar privacy fence material swatch from Elgin, Oregon. " +
      "Replace the existing fence line (or install a realistic 6-foot vertical dog-ear Incense Cedar privacy fence along the yard perimeter shown) using the exact warm golden-reddish cedar wood grain, natural tight knots, rough-sawn texture, and vertical picket proportions from Image 2. " +
      "Preserve the original house, windows, roofline, sky, trees, grass, driveway, shadows, camera angle, and ambient daylight from Image 1 faithfully. Do not alter people, vehicles, or surrounding structures. Photorealistic result with no text or watermarks.",
  },
  "wrc-bevel-siding": {
    id: "wrc-bevel-siding",
    label: "Western Red Cedar Bevel Siding",
    swatchFile: "wrc-bevel-siding.jpg",
    serverPrompt:
      "Architectural photo edit. Image 1 is a customer's home or building exterior photo; Image 2 is a genuine Western Red Cedar horizontal bevel lap siding swatch from Elgin, Oregon. " +
      "Reside the exterior walls shown in Image 1 with realistic horizontal Western Red Cedar bevel lap siding matching the warm honey-cinnamon tones, natural horizontal shadow lines, fine cedar grain, and clean lap overlap of Image 2. " +
      "Preserve all windows, doors, rooflines, stone/concrete foundations, porch structure, sky, landscaping, shadows, and camera perspective from Image 1 exactly. Photorealistic result with no text or watermarks.",
  },
  "board-and-batten": {
    id: "board-and-batten",
    label: "Cedar Board & Batten Siding",
    swatchFile: "board-and-batten.jpg",
    serverPrompt:
      "Architectural photo edit. Image 1 is a customer's home, barn, shop, or cabin exterior photo; Image 2 is a genuine vertical Cedar Board & Batten siding swatch from Elgin, Oregon. " +
      "Clad the exterior siding walls in Image 1 with vertical 1x12 rough-sawn cedar boards and raised 1x3 vertical cedar batten strips matching the rustic grain, warm natural cedar color variation, and vertical relief shadows of Image 2. " +
      "Keep windows, doors, roof, trim geometry, sky, trees, ground, and natural lighting from Image 1 unchanged. Photorealistic architectural finish with no text or watermarks.",
  },
  "cedar-wp11-shiplap": {
    id: "cedar-wp11-shiplap",
    label: "Cedar WP11 Channel Rustic / Shiplap",
    swatchFile: "cedar-wp11-shiplap.jpg",
    serverPrompt:
      "Architectural photo edit. Image 1 is a customer's exterior wall, porch ceiling, or interior accent wall photo; Image 2 is a genuine Cedar WP11 Channel Rustic and Shiplap paneling swatch from Elgin, Oregon. " +
      "Apply Western Red Cedar WP11 channel rustic / shiplap boards with crisp recessed shadow-channel reveals, tight knots, and warm natural cedar tone matching Image 2 onto the target wall or soffit surfaces in Image 1. " +
      "Preserve all windows, doors, furniture, trim, roofline, landscaping, perspective, and real lighting from Image 1. Photorealistic finish with no text or watermarks.",
  },
  "cedar-decking": {
    id: "cedar-decking",
    label: "5/4×6 Cedar Patio Decking",
    swatchFile: "cedar-decking.jpg",
    serverPrompt:
      "Architectural photo edit. Image 1 is a customer's backyard deck, porch, or patio photo; Image 2 is a genuine 5/4x6 eased-edge Western Red Cedar / Incense Cedar decking swatch from Elgin, Oregon. " +
      "Resurface the deck floor or patio deck area in Image 1 with crisp, straight 5/4x6 cedar deck boards with neat 1/8-inch spacing, natural warm amber-cedar color variation, and authentic wood grain matching Image 2. " +
      "Keep the house siding, doors, stairs geometry, railings, outdoor furniture, yard, sky, shadows, and lighting from Image 1 intact. Photorealistic result with no text or watermarks.",
  },
  "heavy-cedar-timbers": {
    id: "heavy-cedar-timbers",
    label: "Heavy Western Red Cedar Timbers",
    swatchFile: "heavy-cedar-timbers.jpg",
    serverPrompt:
      "Architectural photo edit. Image 1 is a customer's porch, entry, pergola, or timber-frame structure photo; Image 2 is a genuine mill-direct Heavy Western Red Cedar structural timber (6x6 to 8x8 / 4x10) swatch from Elgin, Oregon. " +
      "Upgrade the visible porch posts, overhead beams, pergola rafters, or gable timber accents in Image 1 to substantial rough-sawn Western Red Cedar heavy timbers matching the rich golden-brown wood grain, solid squared dimensions, and natural knots of Image 2. " +
      "Preserve the rest of the home, roofing, siding, landscaping, sky, lighting, and exact camera angle from Image 1. Photorealistic result with no text or watermarks.",
  },
};

interface NormalizedBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

type SupportedMime = "image/jpeg" | "image/png" | "image/webp";

interface InspectedImage {
  mime: SupportedMime;
  width: number;
  height: number;
}

function isVisualizerEnabled(): boolean {
  return Boolean(
    process.env.GEMINI_API_KEY?.trim() &&
      process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim() &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() &&
      process.env.TURNSTILE_SECRET_KEY?.trim() &&
      isUpstashConfigured() &&
      isTurnstileServerConfigured()
  );
}

function getDailyGlobalCap(): number {
  const raw = Number(process.env.VISUALIZER_DAILY_CAP);
  if (Number.isFinite(raw) && raw >= 1 && raw <= 250) {
    return Math.floor(raw);
  }
  return 250;
}

function parseOptionalBox(raw: FormDataEntryValue | null): {
  ok: true;
  box: NormalizedBox | null;
} | {
  ok: false;
  error: string;
} {
  if (raw === null) return { ok: true, box: null };
  if (typeof raw !== "string") {
    return { ok: false, error: "Invalid region selection format." };
  }
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, box: null };
  if (trimmed.length > 256) {
    return { ok: false, error: "Invalid region selection payload." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: "Invalid region selection JSON." };
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return { ok: false, error: "Invalid region selection object." };
  }

  const record = parsed as Record<string, unknown>;
  const x = typeof record.x === "number" ? record.x : Number.NaN;
  const y = typeof record.y === "number" ? record.y : Number.NaN;
  const w = typeof record.w === "number" ? record.w : Number.NaN;
  const h = typeof record.h === "number" ? record.h : Number.NaN;

  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(w) ||
    !Number.isFinite(h)
  ) {
    return { ok: false, error: "Region coordinates must be finite numbers." };
  }

  if (x < 0 || x > 1 || y < 0 || y > 1 || w < 0.05 || w > 1 || h < 0.05 || h > 1) {
    return {
      ok: false,
      error: "Selected region must be within the image bounds and at least 5% wide and tall.",
    };
  }

  const clampedW = Math.min(w, 1 - x);
  const clampedH = Math.min(h, 1 - y);
  if (clampedW < 0.05 || clampedH < 0.05) {
    return {
      ok: false,
      error: "Selected region is too small.",
    };
  }

  return {
    ok: true,
    box: {
      x: Math.round(x * 1000) / 1000,
      y: Math.round(y * 1000) / 1000,
      w: Math.round(clampedW * 1000) / 1000,
      h: Math.round(clampedH * 1000) / 1000,
    },
  };
}

function sniffMagicMime(buf: Buffer): SupportedMime | null {
  if (buf.byteLength < 12) return null;

  // Reject SVG / XML / HTML payloads explicitly
  const headText = buf.subarray(0, Math.min(256, buf.byteLength)).toString("utf8").trimStart().toLowerCase();
  if (
    headText.startsWith("<svg") ||
    headText.startsWith("<?xml") ||
    headText.startsWith("<!doctype") ||
    headText.startsWith("<html")
  ) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.byteLength >= 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buf.byteLength >= 25 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

function parsePngDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.byteLength < 24) return null;
  if (buf.toString("ascii", 12, 16) !== "IHDR") return null;
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

function parseJpegDimensions(buf: Buffer): { width: number; height: number } | null {
  let offset = 2;
  const len = buf.byteLength;

  while (offset + 1 < len) {
    // Find marker prefix 0xFF
    if (buf[offset] !== 0xff) {
      return null;
    }
    while (offset < len && buf[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= len) return null;

    const marker = buf[offset];
    offset += 1;

    // Standalone markers without length
    if (
      marker === 0xd8 ||
      marker === 0x01 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      continue;
    }

    // End of image or start of scan reached before SOF
    if (marker === 0xd9 || marker === 0xda) {
      return null;
    }

    if (offset + 2 > len) return null;
    const segmentLength = buf.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > len) {
      return null;
    }

    // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);

    if (isSof) {
      if (segmentLength < 7 || offset + 7 > len) return null;
      const height = buf.readUInt16BE(offset + 3);
      const width = buf.readUInt16BE(offset + 5);
      return { width, height };
    }

    offset += segmentLength;
  }

  return null;
}

function parseWebpDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.byteLength < 25) return null;
  const chunkHeader = buf.toString("ascii", 12, 16);

  if (chunkHeader === "VP8 ") {
    if (buf.byteLength < 30) return null;
    if (buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a) {
      return null;
    }
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }

  if (chunkHeader === "VP8L") {
    if (buf.byteLength < 25 || buf[20] !== 0x2f) return null;
    const bits = buf.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return { width, height };
  }

  if (chunkHeader === "VP8X") {
    if (buf.byteLength < 30) return null;
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }

  return null;
}

function inspectImageBuffer(buf: Buffer): {
  ok: true;
  image: InspectedImage;
} | {
  ok: false;
  error: string;
} {
  const mime = sniffMagicMime(buf);
  if (!mime) {
    return {
      ok: false,
      error:
        "Unsupported image format. Please upload a JPEG, PNG, or WebP photo (iPhone HEIC photos should be exported as JPEG first).",
    };
  }

  let dims: { width: number; height: number } | null = null;
  if (mime === "image/png") {
    dims = parsePngDimensions(buf);
  } else if (mime === "image/jpeg") {
    dims = parseJpegDimensions(buf);
  } else {
    dims = parseWebpDimensions(buf);
  }

  if (
    !dims ||
    dims.width <= 0 ||
    dims.height <= 0 ||
    dims.width > MAX_IMAGE_EDGE_PX ||
    dims.height > MAX_IMAGE_EDGE_PX ||
    dims.width * dims.height > MAX_IMAGE_PIXELS
  ) {
    return {
      ok: false,
      error:
        "Image dimensions exceed our safe preview limit (max 2048×2048 / 4.19 megapixels). Please upload a smaller photo.",
    };
  }

  return {
    ok: true,
    image: {
      mime,
      width: dims.width,
      height: dims.height,
    },
  };
}

interface ExtractedGeminiImage {
  data: string;
  mimeType: string;
}

function extractImageFromGeminiResponse(payload: unknown): ExtractedGeminiImage | null {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return null;
  }
  const root = payload as Record<string, unknown>;

  const tryReadBlock = (block: unknown): ExtractedGeminiImage | null => {
    if (typeof block !== "object" || block === null || Array.isArray(block)) {
      return null;
    }
    const rec = block as Record<string, unknown>;
    if (
      rec.type === "image" &&
      typeof rec.data === "string" &&
      rec.data.length > 0
    ) {
      const mimeType =
        typeof rec.mime_type === "string" && rec.mime_type.trim()
          ? rec.mime_type.trim()
          : "image/jpeg";
      return { data: rec.data, mimeType };
    }
    return null;
  };

  // Standard Interactions API `outputs` array
  if (Array.isArray(root.outputs)) {
    for (const block of root.outputs) {
      const found = tryReadBlock(block);
      if (found) return found;
    }
  }

  // Fallback for `steps[].content[]` format
  if (Array.isArray(root.steps)) {
    for (const step of root.steps) {
      if (typeof step !== "object" || step === null || Array.isArray(step)) {
        continue;
      }
      const stepRec = step as Record<string, unknown>;
      if (Array.isArray(stepRec.content)) {
        for (const block of stepRec.content) {
          const found = tryReadBlock(block);
          if (found) return found;
        }
      }
    }
  }

  return null;
}

export async function GET() {
  return NextResponse.json(
    { enabled: isVisualizerEnabled() },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  try {
    // 1. All-5-Guard Fail-Closed Check
    if (!isVisualizerEnabled()) {
      return NextResponse.json(
        {
          error:
            "The live AI Cedar Visualizer is currently being enabled. Explore our cedar lookbook presets or request a direct quote in the meantime.",
          configured: false,
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    // 2. Strict Origin Check
    if (
      !verifyRequestOrigin(request, {
        allowMultipart: true,
        requireOriginInProd: true,
      })
    ) {
      return NextResponse.json(
        { error: "Invalid request origin or content type." },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    // 3. Payload Cap BEFORE Parsing
    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredLength = Number(contentLengthHeader);
      if (Number.isFinite(declaredLength) && declaredLength > MAX_CONTENT_LENGTH_BYTES) {
        return NextResponse.json(
          {
            error:
              "Uploaded photo is too large. Please choose a standard photo under 3.5 MB.",
          },
          { status: 413, headers: NO_STORE_HEADERS }
        );
      }
    }

    // 4. Parse Multipart FormData
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "Unable to parse uploaded form data." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const imageEntry = formData.get("image");
    const presetEntry = formData.get("presetId");
    const turnstileEntry = formData.get("turnstileToken");
    const boxEntry = formData.get("box");

    if (!(imageEntry instanceof File) || imageEntry.size <= 0) {
      return NextResponse.json(
        { error: "Please upload a photo of your project area first." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (imageEntry.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        {
          error:
            "Photo file exceeds the 3.5 MB limit. Please try a smaller photo.",
        },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }

    const parsedBox = parseOptionalBox(boxEntry);
    if (!parsedBox.ok) {
      return NextResponse.json(
        { error: parsedBox.error },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // 5. Turnstile Verification (strictly required)
    const turnstile = await verifyTurnstileToken({
      token: typeof turnstileEntry === "string" ? turnstileEntry : "",
      request,
      expectedAction: "visualizer",
      requireConfigured: true,
    });

    if (!turnstile.ok) {
      return NextResponse.json(
        {
          error:
            turnstile.error ||
            "Security verification failed. Please complete the check and try again.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // 6. Distributed Upstash Quota (FAIL-CLOSED)
    const rateLimit = await checkDistributedRateLimit({
      request,
      bucket: "visualizer",
      limit: 2,
      windowSec: 86400,
      failClosed: true,
      globalDailyLimit: getDailyGlobalCap(),
    });

    if (!rateLimit.allowed) {
      if (rateLimit.reason === "unavailable") {
        return NextResponse.json(
          {
            error:
              "Our preview quota service is temporarily unavailable. Please try again shortly or call (541) 805-1190.",
          },
          { status: 503, headers: NO_STORE_HEADERS }
        );
      }

      if (rateLimit.reason === "global_cap") {
        return NextResponse.json(
          {
            error:
              "Today's AI Cedar Visualizer capacity has been reached. Browse our cedar lookbook or request a free quote — previews reset daily.",
          },
          { status: 429, headers: NO_STORE_HEADERS }
        );
      }

      return NextResponse.json(
        {
          error:
            "You've reached the daily limit of 2 AI cedar previews per visitor. Request a direct quote or call (541) 805-1190 for cedar samples and mill-direct pricing.",
        },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    // 7. Strict Preset Enum Lookup (ZERO freeform prompt input)
    const presetKey = typeof presetEntry === "string" ? presetEntry.trim() : "";
    if (!Object.prototype.hasOwnProperty.call(VISUALIZER_PRESETS, presetKey)) {
      return NextResponse.json(
        { error: "Please select a valid Indian Creek Exchange cedar preset." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const preset = VISUALIZER_PRESETS[presetKey as VisualizerPresetId];

    // 8. Magic-Byte + Pixel-Bomb Dimension Validation
    const userBuffer = Buffer.from(await imageEntry.arrayBuffer());
    if (userBuffer.byteLength <= 0 || userBuffer.byteLength > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Invalid photo size." },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }

    const inspected = inspectImageBuffer(userBuffer);
    if (!inspected.ok) {
      return NextResponse.json(
        { error: inspected.error },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // 9. Read Local 512px Cedar Swatch
    const swatchPath = path.join(
      process.cwd(),
      "src/data/visualizer-swatches",
      preset.swatchFile
    );
    const swatchBuffer = await fs.readFile(swatchPath);
    const swatchBase64 = swatchBuffer.toString("base64");
    const userBase64 = userBuffer.toString("base64");

    let regionInstruction = "";
    if (parsedBox.box) {
      const leftPct = Math.round(parsedBox.box.x * 100);
      const topPct = Math.round(parsedBox.box.y * 100);
      const rightPct = Math.round((parsedBox.box.x + parsedBox.box.w) * 100);
      const bottomPct = Math.round((parsedBox.box.y + parsedBox.box.h) * 100);
      regionInstruction = ` Focus the cedar material replacement specifically inside the selected region spanning horizontally from ${leftPct}% to ${rightPct}% (left to right) and vertically from ${topPct}% to ${bottomPct}% (top to bottom) of Image 1, keeping everything outside that region faithfully preserved.`;
    }

    // 10. Zero-dep fetch() to Gemini Interactions API (Nano Banana 3)
    const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
    const apiRevision =
      process.env.GEMINI_INTERACTIONS_API_REVISION?.trim() || "2026-05-20";
    const modelName =
      process.env.GEMINI_VISUALIZER_MODEL?.trim() ||
      "models/gemini-nano-banana-3";

    const geminiRes = await fetch(GEMINI_INTERACTIONS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
        "Api-Revision": apiRevision,
      },
      body: JSON.stringify({
        model: modelName,
        input: [
          {
            type: "text",
            text: `${preset.serverPrompt}${regionInstruction}`,
          },
          {
            type: "image",
            data: userBase64,
            mime_type: inspected.image.mime,
          },
          {
            type: "image",
            data: swatchBase64,
            mime_type: "image/jpeg",
          },
        ],
        response_modalities: ["IMAGE"],
        generation_config: {
          image_config: {
            image_size: "1K",
          },
          thinking_level: "minimal",
        },
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (!geminiRes.ok) {
      console.error(
        "[visualizer] Upstream Gemini error status:",
        geminiRes.status
      );
      return NextResponse.json(
        {
          error:
            "We couldn't generate that preview right now. Please try another photo or request a free quote from our Elgin yard.",
        },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    const geminiPayload: unknown = await geminiRes.json();
    const extracted = extractImageFromGeminiResponse(geminiPayload);
    if (!extracted) {
      console.error("[visualizer] Gemini response contained no image output.");
      return NextResponse.json(
        {
          error:
            "No preview image was returned for that photo. Try a clearer daytime exterior photo or contact our Elgin yard directly.",
        },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    // Verify generated bytes are a genuine raster image before returning
    const outputBuffer = Buffer.from(extracted.data, "base64");
    const outputMime = sniffMagicMime(outputBuffer);
    if (!outputMime) {
      console.error("[visualizer] Upstream returned non-image binary payload.");
      return NextResponse.json(
        {
          error:
            "Preview validation failed. Please try again or call (541) 805-1190.",
        },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        imageDataUrl: `data:${outputMime};base64,${extracted.data}`,
        presetId: preset.id,
        presetLabel: preset.label,
        disclaimer:
          "AI preview — natural cedar grain, knots, and color tones vary by mill run.",
        remainingToday: rateLimit.remaining,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    console.error(
      "[visualizer] Route error:",
      isTimeout ? "Upstream timeout" : "Unexpected error"
    );
    return NextResponse.json(
      {
        error: isTimeout
          ? "Preview generation timed out. Please try again with a clearer photo or request a direct quote."
          : "Unable to process your preview right now. Please try again or call (541) 805-1190.",
      },
      { status: isTimeout ? 504 : 500, headers: NO_STORE_HEADERS }
    );
  }
}
