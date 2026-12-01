"use server";

import { headers } from "next/headers";
import { getLocale } from "next-intl/server";

import {
  normalizeContact,
  sendContactEmail,
  validateContact,
  type ContactState,
} from "@/lib/contact";

// shortcut: per-instance memory, so limits are approximate on serverless; move to Redis/KV if spam appears.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  hits.push(now);
  recent.set(key, hits);
  return hits.length > MAX_PER_WINDOW;
}

export async function sendContact(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values = normalizeContact({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  // Honeypot: bots fill every field. Pretend success so they do not retry.
  if (formData.get("company")) return { status: "success" };

  const fieldErrors = validateContact(values);
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", code: "invalid", fieldErrors, values };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) return { status: "error", code: "failed", values };

  const apiKey = process.env.RESEND_API;
  if (!apiKey) {
    console.error("[contact] RESEND_API is not configured");
    return { status: "error", code: "unavailable", values };
  }

  try {
    const sent = await sendContactEmail(values, { apiKey, locale: await getLocale() });
    return sent ? { status: "success" } : { status: "error", code: "failed", values };
  } catch (error) {
    console.error("[contact] Email request failed", (error as Error).name);
    return { status: "error", code: "failed", values };
  }
}
