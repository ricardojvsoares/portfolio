export type ContactField = "name" | "email" | "message";

export type ContactErrorKey =
  | "nameRequired"
  | "nameTooLong"
  | "emailInvalid"
  | "messageTooShort"
  | "messageTooLong";

export type ContactInput = Record<ContactField, string>;

export type ContactState = {
  status: "idle" | "success" | "error";
  code?: "invalid" | "failed" | "unavailable";
  fieldErrors?: Partial<Record<ContactField, ContactErrorKey>>;
  values?: ContactInput;
};

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  messageMin: 10,
  messageMax: 5000,
} as const;

const EMAIL_PATTERN = /^[^\s@<>()[\]\,;:"]+@[^\s@<>()[\]\,;:"]+\.[^\s@<>()[\]\,;:"]{2,}$/;

/** Collapses whitespace and strips control characters (incl. CR/LF, so header injection is impossible). */
function singleLine(value: string) {
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
}

export function normalizeContact(raw: Partial<Record<ContactField, unknown>>): ContactInput {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    name: singleLine(text(raw.name)),
    email: singleLine(text(raw.email)).toLowerCase(),
    // Keep line breaks in the message body, drop other control characters.
    message: text(raw.message)
      .replace(/\r\n?/g, "\n")
      .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
      .trim(),
  };
}

export function validateContact(
  input: ContactInput,
): Partial<Record<ContactField, ContactErrorKey>> {
  const errors: Partial<Record<ContactField, ContactErrorKey>> = {};

  if (!input.name) errors.name = "nameRequired";
  else if (input.name.length > CONTACT_LIMITS.name) errors.name = "nameTooLong";

  if (input.email.length > CONTACT_LIMITS.email || !EMAIL_PATTERN.test(input.email)) {
    errors.email = "emailInvalid";
  }

  if (input.message.length < CONTACT_LIMITS.messageMin) errors.message = "messageTooShort";
  else if (input.message.length > CONTACT_LIMITS.messageMax) errors.message = "messageTooLong";

  return errors;
}

export const CONTACT_FROM = "Ricardo Soares Portfolio <contact@ricardosoares.dev>";
export const CONTACT_TO = "geral.ricardosoares@gmail.com";

/** Sends the message through Resend's REST API. Returns false on any delivery failure. */
export async function sendContactEmail(
  input: ContactInput,
  { apiKey, locale, fetchImpl = fetch }: { apiKey: string; locale: string; fetchImpl?: typeof fetch },
): Promise<boolean> {
  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: CONTACT_FROM,
      to: [CONTACT_TO],
      reply_to: input.email,
      subject: `Portfolio contact — ${input.name}`,
      text: [
        `Name: ${input.name}`,
        `Email: ${input.email}`,
        `Site language: ${locale}`,
        "",
        input.message,
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    // Log status and Resend's error name only; never the API key or the visitor's message.
    const body = (await response.json().catch(() => null)) as { name?: string } | null;
    console.error("[contact] Resend rejected the email", response.status, body?.name);
    return false;
  }
  return true;
}
