import { CONTACT_EMAIL } from "@/lib/contact";
import { contactSchema } from "@/lib/validation/schemas";

export type ContactResult =
  | { ok: true }
  | { ok: false; errors: Record<string, string[]>; message?: string };

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM = "Sadi Hub <onboarding@resend.dev>";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderText(payload: {
  name: string;
  email: string;
  message: string;
  receivedAt: string;
}): string {
  return [
    `New contact message from ${payload.name} <${payload.email}>`,
    `Received: ${payload.receivedAt}`,
    "",
    payload.message,
    "",
    `Reply directly to ${payload.email}.`,
  ].join("\n");
}

function renderHtml(payload: {
  name: string;
  email: string;
  message: string;
  receivedAt: string;
}): string {
  const name = escapeHtml(payload.name);
  const email = escapeHtml(payload.email);
  return [
    '<div style="font-family:system-ui,sans-serif;line-height:1.5">',
    "<p><strong>New contact message</strong></p>",
    "<p>",
    `From: ${name}<br>`,
    `Email: <a href="mailto:${email}">${email}</a><br>`,
    `Received: ${escapeHtml(payload.receivedAt)}`,
    "</p>",
    `<p style="white-space:pre-wrap">${escapeHtml(payload.message)}</p>`,
    "</div>",
  ].join("");
}

async function sendWithResend(
  payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
    receivedAt: string;
  },
  apiKey: string,
): Promise<boolean> {
  const to = (process.env.CONTACT_TO_EMAIL || CONTACT_EMAIL)
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM;

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: payload.email,
        subject: `[Contact] ${payload.subject}`,
        text: renderText(payload),
        html: renderHtml(payload),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error(
        JSON.stringify({
          level: "error",
          scope: "contact_email",
          status: response.status,
        }),
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "error",
        scope: "contact_email",
        message: error instanceof Error ? error.name : "unknown",
      }),
    );
    return false;
  }
}

/**
 * Validated messages are delivered by email through Resend when RESEND_API_KEY
 * is set, otherwise forwarded to an optional webhook. With neither configured,
 * only redacted delivery metadata is logged, never the sender's PII or body.
 */
export async function submitContact(input: unknown): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const payload = {
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
    receivedAt: new Date().toISOString(),
  };

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const delivered = await sendWithResend(payload, resendKey);
    if (!delivered) {
      return {
        ok: false,
        errors: {},
        message: "Could not deliver your message.",
      };
    }
    console.info(
      JSON.stringify({
        level: "info",
        scope: "contact",
        status: "sent",
        provider: "resend",
        receivedAt: payload.receivedAt,
      }),
    );
    return { ok: true };
  }

  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (webhook) {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      console.error(
        JSON.stringify({
          level: "error",
          scope: "contact_webhook",
          status: response.status,
        }),
      );
      return {
        ok: false,
        errors: {},
        message: "Could not deliver your message.",
      };
    }
  } else {
    console.info(
      JSON.stringify({
        level: "info",
        scope: "contact",
        status: "logged",
        receivedAt: payload.receivedAt,
        subjectLength: payload.subject.length,
        messageLength: payload.message.length,
      }),
    );
  }

  return { ok: true };
}
