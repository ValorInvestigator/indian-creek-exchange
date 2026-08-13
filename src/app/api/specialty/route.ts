import { Resend } from "resend";
import { NextResponse } from "next/server";
import { sanitize, isBotSubmission, rateLimit, clientIp } from "@/lib/form-security";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Silently accept bot submissions so no conversion fires and no email sends.
    if (isBotSubmission(body)) {
      return NextResponse.json({ success: true });
    }

    if (!rateLimit(clientIp(req))) {
      return NextResponse.json(
        { error: "Too many requests. Please call us at (541) 805-1190." },
        { status: 429 }
      );
    }

    // Escape every field -- these are interpolated into an HTML email below.
    const name = sanitize(body.name, 100);
    const company = sanitize(body.company, 150);
    const phone = sanitize(body.phone, 30);
    const email = sanitize(body.email, 100);
    const projectType = sanitize(body.projectType, 100);
    const species = sanitize(body.species, 150);
    const quantity = sanitize(body.quantity, 100);
    const delivery = sanitize(body.delivery, 200);
    const timeline = sanitize(body.timeline, 100);
    const notes = sanitize(body.notes, 2000);

    if (!name || !phone || !projectType) {
      return NextResponse.json(
        { error: "Name, phone, and project type are required." },
        { status: 400 }
      );
    }

    if (phone.replace(/\D/g, "").length < 7) {
      return NextResponse.json(
        { error: "Please provide a valid phone number." },
        { status: 400 }
      );
    }

    const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
    if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const { error } = await resend.emails.send({
      from: "Indian Creek Exchange <specialty@indian-creek-exchange.com>",
      to: ["mike@unityforest.com", "jason@unityforest.com", "ryan@unityforest.com"],
      replyTo: rawEmail || undefined,
      subject: `Specialty/Bulk Order — ${company || name} — ${projectType}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1a3a2a; padding: 24px; border-radius: 8px 8px 0 0;">
            <h1 style="color: #f59e0b; margin: 0; font-size: 22px; text-transform: uppercase; letter-spacing: 2px;">Specialty / Bulk Order Inquiry</h1>
            <p style="color: #a7c4b5; margin: 8px 0 0; font-size: 14px;">Indian Creek Exchange -- indian-creek-exchange.com</p>
          </div>
          <div style="background: #ffffff; padding: 32px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151; width: 160px;">Contact Name</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${name}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Company</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${company || "Not provided"}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Phone</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${phone}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Email</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${email || "Not provided"}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Project Type</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${projectType}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Species / Material</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${species || "Not specified"}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Est. Quantity</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${quantity || "Not specified"}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Delivery Location</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${delivery || "Not provided"}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #374151;">Timeline</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${timeline || "Not specified"}</td></tr>
            </table>
            ${notes ? `
            <div style="margin-top: 24px;">
              <p style="font-weight: bold; color: #374151; margin-bottom: 8px;">Additional Notes:</p>
              <p style="color: #111827; background: #f9fafb; padding: 16px; border-radius: 6px; border: 1px solid #e5e7eb; line-height: 1.6; white-space: pre-wrap;">${notes}</p>
            </div>` : ""}
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Specialty route error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
