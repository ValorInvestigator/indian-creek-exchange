import { Resend } from "resend";
import { NextResponse } from "next/server";
import {
  checkDistributedRateLimit,
  isBotSubmission,
  isValidEmail,
  isValidPhone,
  parseJsonBody,
  sanitizeHeader,
  sanitizeHtml,
  sanitizePlainText,
  verifyRequestOrigin,
  verifyTurnstileToken,
} from "@/lib/form-security";

const MAX_BODY_BYTES = 32768;

const DEFAULT_SPECIALTY_RECIPIENTS = [
  "mike@unityforest.com",
  "jason@unityforest.com",
  "ryan@unityforest.com",
];

function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function getSpecialtyRecipients(): string[] {
  const override = process.env.SPECIALTY_RECIPIENTS;
  if (!override) return DEFAULT_SPECIALTY_RECIPIENTS;
  const parsed = override
    .split(",")
    .map((addr) => addr.trim())
    .filter((addr) => isValidEmail(addr));
  return parsed.length > 0 ? parsed : DEFAULT_SPECIALTY_RECIPIENTS;
}

export async function POST(request: Request) {
  try {
    // 1. Origin & Content-Type check BEFORE reading body
    if (!verifyRequestOrigin(request)) {
      return NextResponse.json(
        { error: "Invalid request origin or content type." },
        { status: 403 }
      );
    }

    // 2. Declared Content-Length pre-check BEFORE reading body
    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredLength = Number(contentLengthHeader);
      if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
        return NextResponse.json(
          { error: "Request payload is too large." },
          { status: 413 }
        );
      }
    }

    // 3. Distributed rate limit check BEFORE parsing JSON body
    const rateLimit = await checkDistributedRateLimit({
      request,
      bucket: "specialty",
      limit: 5,
      windowSec: 600,
      failClosed: false,
    });
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many requests. Please call our Elgin yard directly at (541) 805-1190.",
        },
        { status: 429 }
      );
    }

    // 4. Bounded JSON body parse
    const parsed = await parseJsonBody(request, MAX_BODY_BYTES);
    if (!parsed.ok) {
      return NextResponse.json(
        { error: parsed.error },
        { status: parsed.status }
      );
    }

    const body = parsed.data;

    // 5. Silently accept honeypot bot submissions so no conversion fires and no email sends
    if (isBotSubmission(body)) {
      return NextResponse.json({ success: true, ignored: true });
    }

    // 6. Cloudflare Turnstile verification (skipped gracefully when env vars are not configured)
    const turnstile = await verifyTurnstileToken({
      token: body.turnstileToken,
      request,
      expectedAction: "specialty",
      requireConfigured: false,
    });
    if (!turnstile.ok) {
      return NextResponse.json(
        {
          error:
            turnstile.error ??
            "Verification failed. Please complete the check and try again.",
        },
        { status: 400 }
      );
    }

    // Validate raw inputs BEFORE HTML escaping
    const rawName = typeof body.name === "string" ? body.name.trim() : "";
    const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
    const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
    const rawProjectType =
      typeof body.projectType === "string" ? body.projectType.trim() : "";
    const rawDelivery =
      typeof body.delivery === "string" ? body.delivery.trim() : "";

    if (!rawName || !rawPhone || !rawProjectType || !rawDelivery) {
      return NextResponse.json(
        {
          error:
            "Name, phone, project type, and delivery location are required.",
        },
        { status: 400 }
      );
    }

    if (!isValidPhone(rawPhone)) {
      return NextResponse.json(
        { error: "Please provide a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    if (rawEmail && !isValidEmail(rawEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const resend = getResend();
    if (!resend) {
      console.error("Specialty route error: RESEND_API_KEY is not configured.");
      return NextResponse.json(
        {
          error:
            "Order email service is temporarily unavailable. Please call us at (541) 805-1190.",
        },
        { status: 500 }
      );
    }

    // Header-safe values (no HTML entities)
    const subjectName = sanitizeHeader(body.name, 80);
    const subjectCompany = sanitizeHeader(body.company, 80);
    const subjectProject = sanitizeHeader(body.projectType, 80);

    // Optional contractor fields
    const tradePricingRequested = body.tradePricingRequest === true;

    // HTML-escaped values (notes raised to 4000 chars for multi-SKU Quote Lists & takeoffs)
    const nameHtml = sanitizeHtml(body.name, 100);
    const companyHtml = sanitizeHtml(body.company, 150);
    const phoneHtml = sanitizeHtml(body.phone, 35);
    const emailHtml = sanitizeHtml(body.email, 254);
    const projectTypeHtml = sanitizeHtml(body.projectType, 100);
    const speciesHtml = sanitizeHtml(body.species, 150);
    const quantityHtml = sanitizeHtml(body.quantity, 100);
    const deliveryHtml = sanitizeHtml(body.delivery, 200);
    const timelineHtml = sanitizeHtml(body.timeline, 100);
    const offloadTypeHtml = sanitizeHtml(body.offloadType, 150);
    const deliveryScheduleHtml = sanitizeHtml(body.deliverySchedule, 150);
    const notesHtml = sanitizeHtml(body.notes, 4000);

    const utmSourceHtml = sanitizeHtml(body.utm_source, 100);
    const utmMediumHtml = sanitizeHtml(body.utm_medium, 100);
    const utmCampaignHtml = sanitizeHtml(body.utm_campaign, 200);
    const utmTermHtml = sanitizeHtml(body.utm_term, 200);
    const utmContentHtml = sanitizeHtml(body.utm_content, 200);
    const gclidHtml = sanitizeHtml(body.gclid, 200);
    const landingPageHtml = sanitizeHtml(body.landing_page, 300);

    const hasTracking = Boolean(
      utmSourceHtml ||
        utmMediumHtml ||
        utmCampaignHtml ||
        utmTermHtml ||
        utmContentHtml ||
        gclidHtml ||
        landingPageHtml
    );

    // Plain-text fallback values
    const nameText = sanitizePlainText(body.name, 100);
    const companyText =
      sanitizePlainText(body.company, 150) || "Not provided";
    const phoneText = sanitizePlainText(body.phone, 35);
    const emailText = sanitizePlainText(body.email, 254) || "Not provided";
    const projectTypeText = sanitizePlainText(body.projectType, 100);
    const speciesText =
      sanitizePlainText(body.species, 150) || "Not specified";
    const quantityText =
      sanitizePlainText(body.quantity, 100) || "Not specified";
    const deliveryText = sanitizePlainText(body.delivery, 200);
    const timelineText =
      sanitizePlainText(body.timeline, 100) || "Not specified";
    const offloadTypeText = sanitizePlainText(body.offloadType, 150);
    const deliveryScheduleText = sanitizePlainText(body.deliverySchedule, 150);
    const notesText = sanitizePlainText(body.notes, 4000);

    const attributionLines = [
      sanitizePlainText(body.utm_source, 100)
        ? `Source: ${sanitizePlainText(body.utm_source, 100)}`
        : "",
      sanitizePlainText(body.utm_medium, 100)
        ? `Medium: ${sanitizePlainText(body.utm_medium, 100)}`
        : "",
      sanitizePlainText(body.utm_campaign, 200)
        ? `Campaign: ${sanitizePlainText(body.utm_campaign, 200)}`
        : "",
      sanitizePlainText(body.utm_term, 200)
        ? `Keyword: ${sanitizePlainText(body.utm_term, 200)}`
        : "",
      sanitizePlainText(body.utm_content, 200)
        ? `Ad: ${sanitizePlainText(body.utm_content, 200)}`
        : "",
      sanitizePlainText(body.gclid, 200)
        ? `Google Click ID: ${sanitizePlainText(body.gclid, 200)}`
        : "",
      sanitizePlainText(body.landing_page, 300)
        ? `Landing Page: ${sanitizePlainText(body.landing_page, 300)}`
        : "",
    ].filter(Boolean);

    const plainTextBody = [
      "SPECIALTY / BULK ORDER INQUIRY - Indian Creek Exchange",
      "------------------------------------------------------",
      `Contact Name: ${nameText}`,
      `Company: ${companyText}`,
      `Phone: ${phoneText}`,
      `Email: ${emailText}`,
      `Project Type: ${projectTypeText}`,
      `Species / Material: ${speciesText}`,
      `Est. Quantity: ${quantityText}`,
      `Delivery Location: ${deliveryText}`,
      `Timeline: ${timelineText}`,
      ...(offloadTypeText ? [`Offload / Unloading: ${offloadTypeText}`] : []),
      ...(deliveryScheduleText
        ? [`Delivery Schedule: ${deliveryScheduleText}`]
        : []),
      ...(tradePricingRequested
        ? ["Contractor Trade / Volume Pricing: Requested (Yes)"]
        : []),
      ...(notesText ? ["", "Additional Notes:", notesText] : []),
      ...(attributionLines.length > 0
        ? ["", "Ad & Session Attribution:", ...attributionLines]
        : []),
    ].join("\n");

    const { data, error } = await resend.emails.send({
      from: "Indian Creek Exchange <specialty@indian-creek-exchange.com>",
      to: getSpecialtyRecipients(),
      replyTo: rawEmail || undefined,
      subject: `Specialty/Bulk Order: ${subjectCompany || subjectName} - ${subjectProject}`,
      text: plainTextBody,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1a3a2a; padding: 24px; border-radius: 8px 8px 0 0;">
            <h1 style="color: #f59e0b; margin: 0; font-size: 22px; text-transform: uppercase; letter-spacing: 2px;">Specialty / Bulk Order Inquiry</h1>
            <p style="color: #a7c4b5; margin: 8px 0 0; font-size: 14px;">Indian Creek Exchange &mdash; www.indian-creek-exchange.com</p>
          </div>
          <div style="background: #ffffff; padding: 32px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151; width: 160px;">Contact Name</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${nameHtml}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Company</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${companyHtml || "Not provided"}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Phone</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${phoneHtml}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Email</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${emailHtml || "Not provided"}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Project Type</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${projectTypeHtml}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Species / Material</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${speciesHtml || "Not specified"}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Est. Quantity</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${quantityHtml || "Not specified"}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Delivery Location</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${deliveryHtml}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Timeline</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${timelineHtml || "Not specified"}</td></tr>
              ${
                offloadTypeHtml
                  ? `<tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Offload / Unloading</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${offloadTypeHtml}</td></tr>`
                  : ""
              }
              ${
                deliveryScheduleHtml
                  ? `<tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Delivery Schedule</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${deliveryScheduleHtml}</td></tr>`
                  : ""
              }
              ${
                tradePricingRequested
                  ? `<tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Trade / Volume Account</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827; font-weight: bold;">Yes &mdash; Repeat Contractor / Volume Pricing Requested</td></tr>`
                  : ""
              }
            </table>
            ${
              hasTracking
                ? `
            <div style="margin-top: 20px; padding: 12px 16px; background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 6px; font-size: 12px; color: #0369a1;">
              <strong>Ad &amp; Session Attribution:</strong><br/>
              ${utmSourceHtml ? `Source: ${utmSourceHtml}<br/>` : ""}
              ${utmMediumHtml ? `Medium: ${utmMediumHtml}<br/>` : ""}
              ${utmCampaignHtml ? `Campaign: ${utmCampaignHtml}<br/>` : ""}
              ${utmTermHtml ? `Keyword: ${utmTermHtml}<br/>` : ""}
              ${utmContentHtml ? `Ad: ${utmContentHtml}<br/>` : ""}
              ${gclidHtml ? `Google Click ID: ${gclidHtml}<br/>` : ""}
              ${landingPageHtml ? `Landing Page: ${landingPageHtml}` : ""}
            </div>`
                : ""
            }
            ${
              notesHtml
                ? `
            <div style="margin-top: 24px;">
              <p style="font-weight: bold; color: #374151; margin-bottom: 8px;">Additional Notes:</p>
              <p style="color: #111827; background: #f9fafb; padding: 16px; border-radius: 6px; border: 1px solid #e5e7eb; line-height: 1.6; white-space: pre-wrap;">${notesHtml}</p>
            </div>`
                : ""
            }
          </div>
        </div>
      `,
    });

    if (error || !data?.id) {
      console.error("Resend error:", error ?? "No message ID returned");
      return NextResponse.json(
        {
          error:
            "Failed to send specialty order inquiry. Please call us at (541) 805-1190.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Specialty route error:", err);
    return NextResponse.json(
      { error: "Server error. Please call us at (541) 805-1190." },
      { status: 500 }
    );
  }
}
